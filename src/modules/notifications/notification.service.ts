import { emailQueue, smsQueue, whatsappQueue } from "../../queues/index.js";
import type { NotificationJobData } from "./notification.types.js";


export const enqueueEmail = async (
    data: NotificationJobData
) => {
    return emailQueue.add(
        "send-email",
        data,
        {
            jobId: data.deliveryId,
            attempts: 5,
            backoff: {
                type: "exponential",
                delay: 5000,
            },
            removeOnComplete: 1000,
            removeOnFail: false,
        }
    );
};

export const enqueueSMS = async (
    data: NotificationJobData
) => {
    return smsQueue.add(
        "send-sms",
        data,
        {
            jobId: data.deliveryId,
            attempts: 5,
            backoff: {
                type: "exponential",
                delay: 5000,
            },
            removeOnComplete: 1000,
            removeOnFail: false,
        }
    );
};

export const enqueueWhatsApp = async (
    data: NotificationJobData
) => {
    return whatsappQueue.add(
        "send-whatsapp",
        data,
        {
            jobId: data.deliveryId,
            attempts: 5,
            backoff: {
                type: "exponential",
                delay: 5000,
            },
            removeOnComplete: 1000,
            removeOnFail: false,
        }
    );
};