import { Worker, type Job } from "bullmq";
import { bullmqRedis } from "../queues/queue.connection.js";
import { QUEUE_NAMES } from "../queues/queue.names.js";
import { sendWelcomeEmail } from "../modules/msg91/emails/email.service.js";
import { sendDelivery, type DeliveryJobData } from "../modules/notifications/document-notification.service.js";

const isFinalAttempt = (job: Job) => job.attemptsMade + 1 >= (job.opts.attempts ?? 1);


export const emailWorker = new Worker(
    QUEUE_NAMES.EMAIL,
    async (job) => {
        console.log('Processing email job', job.id, job.name);

        switch (job.name) {
            // NotificationDelivery-backed emails (offer letter / certificate)
            case "send-delivery":
                return sendDelivery((job.data as DeliveryJobData).deliveryId, isFinalAttempt(job));

            // legacy: payload is SendWelcomeEmailInput
            default:
                await sendWelcomeEmail(job.data);
                return { sent: true };
        }
    },

    {
        connection: bullmqRedis,
        concurrency: 5,
    }
);

emailWorker.on('completed', (job) => {
    console.log('Email job completed: ', job.id);
});

emailWorker.on('failed', (job, error) => {
    console.log('Email job failed: ', job?.id, error.message);
});
