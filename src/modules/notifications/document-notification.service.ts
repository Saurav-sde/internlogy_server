import axios from "axios";
import prisma from "../../config/prisma.js";
import { env } from "../../config/env.js";
import type { Prisma } from "../../generated/prisma/client.js";
import type { DocumentType, NotificationChannel } from "../../generated/prisma/enums.js";
import { getPdfDownloadUrl } from "../aws/s3.services.js";
import { sendCertificateEmail, sendEnrollmentEmail } from "../msg91/emails/email.service.js";
import { normaliseWhatsAppNumber, sendWhatsAppDocument } from "../msg91/whatsapp/whatsapp.service.js";
import { documentFileName, formatDocumentDate } from "../documents/document.constants.js";

// MSG91 downloads the PDF from this link when it sends the message
const ATTACHMENT_URL_TTL = 60 * 60 * 24; // 24 hours

// outbox eventType per channel (routed to a queue by outbox.dispatcher.ts)
export const DELIVERY_EVENT: Partial<Record<NotificationChannel, string>> = {
    EMAIL: "SEND_EMAIL",
    WHATSAPP: "SEND_WHATSAPP",
};

export type DeliveryJobData = {
    deliveryId: number;
};

type DocumentNotificationData = {
    kind: "DOCUMENT_READY";
    documentId: number;
    documentType: DocumentType;
};

const DOCUMENT_LABEL: Record<DocumentType, string> = {
    OFFER_LETTER: "offer letter",
    CERTIFICATE: "certificate",
};


// ---------------------------------------------------------------------------
// 1. Create the notification + one delivery per channel, inside the caller's transaction.
//    Each delivery gets an outbox event, so nothing is lost if Redis is down.
// ---------------------------------------------------------------------------
export const createDocumentNotification = async (
    tx: Prisma.TransactionClient,
    documentId: number
) => {
    const doc = await tx.enrollmentDocument.findUniqueOrThrow({
        where: { id: documentId },
        include: {
            enrollment: {
                include: {
                    user: { include: { notificationPreference: true } },
                },
            },
        },
    });

    const user = doc.enrollment.user;
    const prefs = user.notificationPreference; // no row = everything enabled

    const targets: { channel: NotificationChannel; recipient: string }[] = [];

    if ((prefs?.emailEnabled ?? true) && user.email)
        targets.push({ channel: "EMAIL", recipient: user.email });

    const whatsapp = normaliseWhatsAppNumber(user.whatsAppNo ?? user.phoneNo);
    if ((prefs?.whatsappEnabled ?? true) && whatsapp)
        targets.push({ channel: "WHATSAPP", recipient: whatsapp });

    if (targets.length === 0) return null;

    const label = DOCUMENT_LABEL[doc.type];
    const data: DocumentNotificationData = {
        kind: "DOCUMENT_READY",
        documentId: doc.id,
        documentType: doc.type,
    };

    const notification = await tx.notification.create({
        data: {
            userId: user.id,
            title: `Your ${label} is ready`,
            message: `Your ${label} for ${doc.programTitle} has been generated.`,
            data,
            status: "PROCESSING",
        },
    });

    for (const target of targets) {
        const delivery = await tx.notificationDelivery.create({
            data: {
                notificationId: notification.id,
                channel: target.channel,
                recipient: target.recipient,
                idempotencyKey: `notification:${notification.id}:${target.channel}`,
            },
        });

        await tx.outboxEvent.create({
            data: {
                eventType: DELIVERY_EVENT[target.channel]!,
                payload: { deliveryId: delivery.id } satisfies DeliveryJobData,
            },
        });
    }

    return notification;
};


// ---------------------------------------------------------------------------
// 2. Send one delivery (called by the email / whatsapp workers)
// ---------------------------------------------------------------------------
type LoadedDocument = NonNullable<Awaited<ReturnType<typeof loadDocument>>>;

const loadDocument = (documentId: number) =>
    prisma.enrollmentDocument.findUnique({
        where: { id: documentId },
        include: { enrollment: { include: { user: true, program: true } } },
    });

const sendEmail = (doc: LoadedDocument, to: string, attachment: { url: string; fileName: string }) => {
    const { user, program, createdAt } = doc.enrollment;
    const name = doc.recipientName || user.name || "Student";
    const programName = doc.programTitle || program.title;

    if (doc.type === "CERTIFICATE") {
        return sendCertificateEmail({
            email: to,
            name,
            programName,
            completionDate: formatDocumentDate(doc.generatedAt ?? new Date()),
            certificateId: doc.certId,
            verificationUrl: `${env.BACKEND_URL}/api/v1/documents/verify/${doc.certId}`,
            attachment,
        });
    }

    return sendEnrollmentEmail({
        email: to,
        name,
        programName,
        enrollmentId: String(doc.enrollmentId),
        startDate: formatDocumentDate(createdAt),
        duration: `${program.durationInWeeks} weeks`,
        enrollmentDate: formatDocumentDate(createdAt),
        dashboardUrl: `${env.FRONTEND_URL}/dashboard`,
        attachment,
    });
};

const sendWhatsApp = (doc: LoadedDocument, to: string, attachment: { url: string; fileName: string }) => {
    const name = doc.recipientName || doc.enrollment.user.name || "Student";
    const programName = doc.programTitle || doc.enrollment.program.title;

    return sendWhatsAppDocument({
        to,
        templateName: doc.type === "CERTIFICATE"
            ? env.MSG91_WHATSAPP_CERTIFICATE_TEMPLATE
            : env.MSG91_WHATSAPP_OFFER_LETTER_TEMPLATE,
        document: attachment,
        bodyParams: [name, programName], // {{1}} = name, {{2}} = program
    });
};

const extractMessageId = (response: unknown): string | null => {
    const r = response as Record<string, any> | undefined;
    const id = r?.data?.unique_id ?? r?.request_id ?? r?.data?.request_id ?? r?.message_id;
    return id ? String(id) : null;
};

const errorMessage = (error: unknown): string => {
    if (axios.isAxiosError(error))
        return JSON.stringify(error.response?.data ?? error.message).slice(0, 1000);
    return (error instanceof Error ? error.message : String(error)).slice(0, 1000);
};


export const sendDelivery = async (deliveryId: number, isFinalAttempt: boolean) => {
    // claim it — SENT / final FAILED deliveries are skipped, so duplicate jobs don't double-send
    const claimed = await prisma.notificationDelivery.updateMany({
        where: { id: deliveryId, status: { in: ["PENDING", "PROCESSING"] } },
        data: { status: "PROCESSING" },
    });

    if (claimed.count === 0) return { skipped: true };

    const delivery = await prisma.notificationDelivery.findUniqueOrThrow({
        where: { id: deliveryId },
        include: { notification: true },
    });

    try {
        const data = delivery.notification.data as DocumentNotificationData | null;
        if (data?.kind !== "DOCUMENT_READY")
            throw new Error(`Unsupported notification kind for delivery ${deliveryId}`);

        const doc = await loadDocument(data.documentId);

        if (!doc || doc.revoked) {
            // nothing to retry — the document is gone or revoked
            await prisma.notificationDelivery.update({
                where: { id: deliveryId },
                data: { status: "FAILED", failedAt: new Date(), lastError: "document missing or revoked" },
            });
            await refreshNotificationStatus(delivery.notificationId);
            return { skipped: true };
        }

        if (doc.status !== "GENERATED" || !doc.s3Key)
            throw new Error(`Document ${doc.id} is not generated yet (status: ${doc.status})`);

        const fileName = doc.fileName ?? documentFileName(doc.type, doc.certId);
        const url = await getPdfDownloadUrl(doc.s3Key, fileName, ATTACHMENT_URL_TTL);
        const attachment = { url, fileName };

        let response: unknown;
        switch (delivery.channel) {
            case "EMAIL":
                response = await sendEmail(doc, delivery.recipient, attachment);
                break;
            case "WHATSAPP":
                response = await sendWhatsApp(doc, delivery.recipient, attachment);
                break;
            default:
                throw new Error(`Channel ${delivery.channel} is not supported for documents`);
        }

        const providerMessageId = extractMessageId(response);

        await prisma.notificationDelivery.update({
            where: { id: deliveryId },
            data: {
                status: "SENT",
                provider: "MSG91",
                providerMessageId,
                sentAt: new Date(),
                lastError: null,
            },
        });

        await refreshNotificationStatus(delivery.notificationId);
        return { providerMessageId };
    } catch (error) {
        await prisma.notificationDelivery.update({
            where: { id: deliveryId },
            data: {
                status: isFinalAttempt ? "FAILED" : "PENDING", // PENDING = will be retried
                failedAt: isFinalAttempt ? new Date() : null,
                lastError: errorMessage(error),
            },
        });

        if (isFinalAttempt) await refreshNotificationStatus(delivery.notificationId);
        throw error; // BullMQ retries with backoff
    }
};


// Roll the delivery statuses up into Notification.status
const refreshNotificationStatus = async (notificationId: number) => {
    const deliveries = await prisma.notificationDelivery.findMany({
        where: { notificationId },
        select: { status: true },
    });

    const statuses = deliveries.map((d) => d.status);
    const done = (s: string) => s === "SENT" || s === "DELIVERED";

    let status: "PROCESSING" | "COMPLETED" | "FAILED" | "PARTIAL_FAILED";
    if (statuses.some((s) => s === "PENDING" || s === "PROCESSING")) status = "PROCESSING";
    else if (statuses.every(done)) status = "COMPLETED";
    else if (statuses.every((s) => s === "FAILED")) status = "FAILED";
    else status = "PARTIAL_FAILED";

    await prisma.notification.update({
        where: { id: notificationId },
        data: { status },
    });
};
