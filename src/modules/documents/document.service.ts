import prisma from "../../config/prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import { getPdfDownloadUrl } from "../aws/s3.services.js";
import type { DocumentType } from "../../generated/prisma/enums.js";
import type { Prisma } from "../../generated/prisma/client.js";

const DOWNLOAD_URL_TTL = 60 * 5; // 5 minutes

// document type -> outbox eventType (must match EVENT_TO_JOB in outbox.dispatcher.ts)
const EVENT_FOR_TYPE: Record<DocumentType, string> = {
    OFFER_LETTER: "GENERATE_OFFER_LETTER",
    CERTIFICATE: "GENERATE_CERTIFICATE",
};

const publicSelect = {
    id: true,
    certId: true,
    enrollmentId: true,
    type: true,
    status: true,
    programTitle: true,
    generatedAt: true,
    revoked: true,
    createdAt: true,
} as const;


// ---------- shared ----------
// Create the OFFER_LETTER record + its outbox event inside the caller's transaction.
// Safe to call twice for the same enrollment: the document is upserted and the event is only added once.
export const queueOfferLetter = async (
    tx: Prisma.TransactionClient,
    input: { enrollmentId: number; recipientName: string; programTitle: string }
) => {
    const existing = await tx.enrollmentDocument.findUnique({
        where: { enrollmentId_type: { enrollmentId: input.enrollmentId, type: "OFFER_LETTER" } },
    });

    if (existing) return existing;

    const document = await tx.enrollmentDocument.create({
        data: {
            enrollmentId: input.enrollmentId,
            type: "OFFER_LETTER",
            recipientName: input.recipientName,
            programTitle: input.programTitle,
        },
    });

    await tx.outboxEvent.create({
        data: {
            eventType: EVENT_FOR_TYPE.OFFER_LETTER,
            payload: { documentId: document.id, enrollmentId: input.enrollmentId },
        },
    });

    return document;
};


// ---------- user ----------
export const getMyDocuments = async (userId: number) => {
    return prisma.enrollmentDocument.findMany({
        where: { enrollment: { userId } },
        select: publicSelect,
        orderBy: { createdAt: "desc" },
    });
};


export const getDownloadUrl = async (documentId: number, userId: number) => {
    const doc = await prisma.enrollmentDocument.findUnique({
        where: { id: documentId },
        include: { enrollment: { select: { userId: true } } },
    });

    // 404 (not 403) so users can't probe for other people's document ids
    if (!doc || doc.enrollment.userId !== userId)
        throw new ApiError(404, "document not found");

    if (doc.revoked)
        throw new ApiError(410, "document has been revoked");

    if (doc.status !== "GENERATED" || !doc.s3Key)
        throw new ApiError(409, `document is not ready yet (status: ${doc.status})`);

    const fileName = doc.fileName ?? `${doc.type.toLowerCase()}-${doc.certId}.pdf`;
    const url = await getPdfDownloadUrl(doc.s3Key, fileName, DOWNLOAD_URL_TTL);

    return { url, expiresIn: DOWNLOAD_URL_TTL };
};


// ---------- public ----------
export const verifyDocument = async (certId: string) => {
    const doc = await prisma.enrollmentDocument.findUnique({
        where: { certId },
        select: {
            certId: true,
            type: true,
            status: true,
            recipientName: true,
            programTitle: true,
            generatedAt: true,
            revoked: true,
            revokedAt: true,
        },
    });

    if (!doc || doc.status !== "GENERATED")
        throw new ApiError(404, "document not found");

    return {
        certId: doc.certId,
        type: doc.type,
        recipientName: doc.recipientName,
        programTitle: doc.programTitle,
        issuedAt: doc.generatedAt,
        valid: !doc.revoked,
        revokedAt: doc.revokedAt,
    };
};


// ---------- admin ----------
export const getEnrollmentDocuments = async (enrollmentId: number) => {
    return prisma.enrollmentDocument.findMany({
        where: { enrollmentId },
        orderBy: { createdAt: "asc" },
    });
};


export const issueCertificate = async (enrollmentId: number) => {
    return prisma.$transaction(async (tx) => {
        const enrollment = await tx.enrollment.findUnique({
            where: { id: enrollmentId },
            include: {
                user: { select: { name: true } },
                program: { select: { title: true } },
            },
        });

        if (!enrollment)
            throw new ApiError(404, "enrollment not found");

        if (enrollment.enrollmentStatus !== "COMPLETED")
            throw new ApiError(409, "enrollment is not completed yet");

        const existing = await tx.enrollmentDocument.findUnique({
            where: { enrollmentId_type: { enrollmentId, type: "CERTIFICATE" } },
        });

        if (existing)
            throw new ApiError(409, `certificate already exists (status: ${existing.status})`);

        const doc = await tx.enrollmentDocument.create({
            data: {
                enrollmentId,
                type: "CERTIFICATE",
                recipientName: enrollment.user.name ?? "",
                programTitle: enrollment.program.title,
            },
        });

        await tx.outboxEvent.create({
            data: {
                eventType: EVENT_FOR_TYPE.CERTIFICATE,
                payload: { documentId: doc.id, enrollmentId },
            },
        });

        return doc;
    });
};


// re-queue a FAILED document, or rebuild a GENERATED one (e.g. after a name fix)
export const regenerateDocument = async (documentId: number) => {
    return prisma.$transaction(async (tx) => {
        const doc = await tx.enrollmentDocument.findUnique({ where: { id: documentId } });

        if (!doc)
            throw new ApiError(404, "document not found");

        if (doc.revoked)
            throw new ApiError(409, "cannot regenerate a revoked document");

        if (doc.status === "PENDING" || doc.status === "PROCESSING")
            throw new ApiError(409, "document generation is already in progress");

        const updated = await tx.enrollmentDocument.update({
            where: { id: documentId },
            data: { status: "PENDING", attempts: 0, lastError: null },
        });

        await tx.outboxEvent.create({
            data: {
                eventType: EVENT_FOR_TYPE[doc.type],
                payload: { documentId: doc.id, enrollmentId: doc.enrollmentId },
            },
        });

        return updated;
    });
};


export const revokeDocument = async (documentId: number, reason: string) => {
    const doc = await prisma.enrollmentDocument.findUnique({ where: { id: documentId } });

    if (!doc)
        throw new ApiError(404, "document not found");

    if (doc.revoked)
        throw new ApiError(409, "document is already revoked");

    return prisma.enrollmentDocument.update({
        where: { id: documentId },
        data: { revoked: true, revokedAt: new Date(), revokedReason: reason },
    });
};
