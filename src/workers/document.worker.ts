import { Worker, type Job } from "bullmq";
import prisma from "../config/prisma.js";
import { bullmqRedis } from "../queues/queue.connection.js";
import { QUEUE_NAMES } from "../queues/queue.names.js";
import { uploadPdf } from "../modules/aws/s3.services.js";
import { generateCertificate } from "../modules/documents/generators/certificate.generator.js";
import { generateOfferLetter } from "../modules/documents/generators/offer-letter.generator.js";
import { calculateTotalHours, documentFileName, formatDocumentDate as formatDate } from "../modules/documents/document.constants.js";
import { createDocumentNotification } from "../modules/notifications/document-notification.service.js";
import type { ProgramMode } from "../generated/prisma/enums.js";

// Payload written to OutboxEvent by payment.service / document.service
export type DocumentJobData = {
    documentId: number;
    enrollmentId: number;
};

const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

const MODE_LABEL: Record<ProgramMode, string> = {
    ONLINE: "Online",
    OFFLINE: "Offline",
    HYBRID: "Hybrid",
};

// The schema stores the student's current year, not semester.
// Indian academic year: Jul–Dec = odd semester (2y - 1), Jan–Jun = even semester (2y).
const deriveSemester = (currentYear: number | null, on: Date): string => {
    if (!currentYear) return "N/A";
    return String(on.getMonth() >= 6 ? currentYear * 2 - 1 : currentYear * 2);
};


const loadDocument = (documentId: number) =>
    prisma.enrollmentDocument.findUnique({
        where: { id: documentId },
        include: {
            enrollment: {
                include: {
                    user: true,
                    program: true,
                },
            },
        },
    });

type LoadedDocument = NonNullable<Awaited<ReturnType<typeof loadDocument>>>;


const buildPdf = async (doc: LoadedDocument, issuedAt: Date): Promise<Buffer> => {
    const { user, program, createdAt } = doc.enrollment;

    const startDate = createdAt;
    const endDate = new Date(startDate.getTime() + program.durationInWeeks * MS_PER_WEEK);

    const common = {
        issueDate: formatDate(issuedAt),
        studentName: doc.recipientName || user.name || "Student",
        internshipDomain: doc.programTitle || program.title,
        startDate: formatDate(startDate),
        endDate: formatDate(endDate),
        totalHours: calculateTotalHours(program.durationInWeeks),
    };

    switch (doc.type) {
        case "CERTIFICATE":
            return generateCertificate({
                ...common,
                certificateNumber: doc.certId, // QR verify URL is built from this
            });

        case "OFFER_LETTER":
            return generateOfferLetter({
                ...common,
                referenceNumber: String(doc.id),
                universityRollNumber: user.registrationId ?? "N/A",
                institutionName: user.college ?? user.university ?? "N/A",
                programme: user.course ?? "N/A",
                semester: deriveSemester(user.currentYear, startDate),
                modeOfInternship: MODE_LABEL[program.mode],
            });

        default:
            throw new Error(`Unsupported document type: ${doc.type satisfies never}`);
    }
};


const processDocument = async (job: Job<DocumentJobData>) => {
    const { documentId } = job.data;

    // 1. Claim the document. GENERATED / revoked docs are skipped, which makes duplicate jobs harmless.
    //    PROCESSING is included so a job that stalled (worker crashed mid-render) can be picked up again.
    const claimed = await prisma.enrollmentDocument.updateMany({
        where: {
            id: documentId,
            revoked: false,
            status: { in: ["PENDING", "PROCESSING", "FAILED"] },
        },
        data: {
            status: "PROCESSING",
            attempts: { increment: 1 },
        },
    });

    if (claimed.count === 0) {
        console.log(`Document ${documentId} skipped (missing, revoked or already generated)`);
        return { skipped: true };
    }

    try {
        const doc = await loadDocument(documentId);
        if (!doc) throw new Error(`Document ${documentId} not found`);

        // keep the original issue date when a document is regenerated
        const issuedAt = doc.generatedAt ?? new Date();

        // 2. Render the PDF
        const pdf = await buildPdf(doc, issuedAt);

        // 3. Upload — deterministic key, so a regenerate overwrites the old file
        const typeSlug = doc.type.toLowerCase().replace("_", "-");

        let key: string;
        if(doc.type === 'OFFER_LETTER')
            key = `offer-letter/${typeSlug}/${doc.certId}.pdf`;
        else 
            key = `certificate/${typeSlug}/${doc.certId}.pdf`;

        const fileName = documentFileName(doc.type, doc.certId);

        const { size } = await uploadPdf(key, pdf);

        // 4. Mark as generated + queue email/whatsapp notifications (same transaction,
        //    so a document is never GENERATED without its notifications being recorded)
        await prisma.$transaction(async (tx) => {
            await tx.enrollmentDocument.update({
                where: { id: documentId },
                data: {
                    status: "GENERATED",
                    s3Key: key, 
                    fileName,
                    fileSize: size,
                    contentType: "application/pdf",
                    generatedAt: issuedAt,
                    lastError: null,
                },
            });

            if (doc.type === "CERTIFICATE") {
                await tx.enrollment.update({
                    where: { id: doc.enrollmentId },
                    data: { certificateGenerated: true },
                });
            }

            await createDocumentNotification(tx, documentId);
        });

        return { key, size };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);

        await prisma.enrollmentDocument.update({
            where: { id: documentId },
            data: { status: "FAILED", lastError: message.slice(0, 1000) },
        });

        throw error; // let BullMQ retry with backoff
    }
};


export const documentWorker = new Worker<DocumentJobData>(
    QUEUE_NAMES.DOCUMENT,
    processDocument,
    {
        connection: bullmqRedis,
        concurrency: 2, // each job opens a Chrome page; keep this low
    }
);

documentWorker.on("completed", (job, result) => {
    console.log(`Document job ${job.id} (${job.name}) completed`, result);
});

documentWorker.on("failed", (job, error) => {
    console.error(`Document job ${job?.id} (${job?.name}) failed [attempt ${job?.attemptsMade}]:`, error.message);
});
