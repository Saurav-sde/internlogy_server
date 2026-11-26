import { Worker, type Job } from "bullmq";
import { bullmqRedis } from "../queues/queue.connection.js";
import { QUEUE_NAMES } from "../queues/queue.names.js";
import { sendDelivery, type DeliveryJobData } from "../modules/notifications/document-notification.service.js";

const isFinalAttempt = (job: Job) => job.attemptsMade + 1 >= (job.opts.attempts ?? 1);


export const whatsappWorker = new Worker<DeliveryJobData>(
    QUEUE_NAMES.WHATSAPP,
    async (job) => {
        console.log('Processing whatsapp job', job.id, job.name);
        return sendDelivery(job.data.deliveryId, isFinalAttempt(job));
    },
    {
        connection: bullmqRedis,
        concurrency: 5,
    }
);

whatsappWorker.on('completed', (job) => {
    console.log('WhatsApp job completed: ', job.id);
});

whatsappWorker.on('failed', (job, error) => {
    console.log('WhatsApp job failed: ', job?.id, error.message);
});
