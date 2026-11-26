import { Queue } from "bullmq";
import { bullmqRedis } from "./queue.connection.js";
import { QUEUE_NAMES } from "./queue.names.js";


export const emailQueue = new Queue(
    QUEUE_NAMES.EMAIL,
    {
        connection: bullmqRedis
    }
);


export const smsQueue = new Queue(
    QUEUE_NAMES.SMS,
    {
        connection: bullmqRedis
    }
);

export const whatsappQueue = new Queue(
    QUEUE_NAMES.WHATSAPP,
    {
        connection: bullmqRedis,
    }
);


export const documentQueue = new Queue(
    QUEUE_NAMES.DOCUMENT,
    {
        connection: bullmqRedis,
        defaultJobOptions: {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 5000
            },
            removeOnComplete: 1000,
            removeOnFail: false
        }
    }
);
