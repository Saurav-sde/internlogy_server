// Single source of truth for queue names — producers (Queue) and consumers (Worker) must match exactly.
export const QUEUE_NAMES = {
    EMAIL: "email-notifications",
    SMS: "sms-notifications",
    WHATSAPP: "whatsapp-notifications",
    DOCUMENT: "document-generation",
} as const;
