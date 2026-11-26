import prisma from "../config/prisma.js";
import { Prisma } from "../generated/prisma/client.js";
import type { Queue } from "bullmq";
import { documentQueue, emailQueue, whatsappQueue } from "../queues/index.js";

const BATCH_SIZE = 20;
const POLL_INTERVAL = 5000;

type OutboxRow = {
    id: number;
    eventType: string;
    payload: Prisma.JsonValue;
};

// eventType in the outbox table -> which queue + job name it goes to
const EVENT_ROUTES: Record<string, { queue: Queue; jobName: string }> = {
    GENERATE_OFFER_LETTER: { queue: documentQueue, jobName: "generate-offer-letter" },
    GENERATE_CERTIFICATE: { queue: documentQueue, jobName: "generate-certificate" },
    SEND_EMAIL: { queue: emailQueue, jobName: "send-delivery" },
    SEND_WHATSAPP: { queue: whatsappQueue, jobName: "send-delivery" },
};

const SUPPORTED_EVENTS = Object.keys(EVENT_ROUTES);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let running = true; 

const dispatchBatch = async (): Promise<number> => {
    return prisma.$transaction(
        async (tx) => {
            // 1. Lock a batch of unprocessed events (other dispatchers skip these rows)
            const events = await tx.$queryRaw<OutboxRow[]>`
                SELECT "id", "eventType", "payload"
                FROM "OutboxEvent"
                WHERE "processedAt" IS NULL
                  AND "eventType" IN (${Prisma.join(SUPPORTED_EVENTS)})
                ORDER BY "createdAt" ASC
                LIMIT ${BATCH_SIZE}
                FOR UPDATE SKIP LOCKED
            `;

            if (events.length === 0) return 0;

            // 2. Push each event to the queue
            for (const event of events) {
                const route = EVENT_ROUTES[event.eventType]!;
                await route.queue.add(
                    route.jobName,
                    event.payload,
                    {
                        jobId: `outbox-${event.id}`, // stops duplicate jobs if a row is retried
                        attempts: 5,
                        backoff: { type: "exponential", delay: 5000 },
                        removeOnComplete: 1000,
                        removeOnFail: 5000,
                    }
                );
            }

            // 3. Mark them as dispatched
            await tx.outboxEvent.updateMany({
                where: { id: { in: events.map((e) => e.id) } },
                data: { processedAt: new Date() },
            });

            return events.length;
        },
        { timeout: 30_000 } // the default 5s can be too short while talking to Redis
    );
};

const startDispatcher = async () => {
    console.log("Outbox dispatcher started");

    while (running) {
        try {
            const count = await dispatchBatch();

            if (count === 0) {
                await sleep(POLL_INTERVAL);
                continue;
            }

            console.log(`Dispatched ${count} outbox events`);
            // a full batch probably means more rows are waiting, so loop again without sleeping
        } catch (error) {
            console.error("Outbox dispatcher error:", error);
            await sleep(POLL_INTERVAL);
        }
    }
};

const shutdown = async () => {
    console.log("Shutting down outbox dispatcher...");
    running = false;
    await Promise.all([documentQueue.close(), emailQueue.close(), whatsappQueue.close()]);
    await prisma.$disconnect();
    process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

startDispatcher();