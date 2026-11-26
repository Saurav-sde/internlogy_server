import { env } from "../../../config/env.js";
import { msg91Client } from "../../../config/msg91.js";

// MSG91 WhatsApp lives on api.msg91.com (not control.msg91.com), so an absolute URL is used.
const WHATSAPP_BULK_URL = "https://api.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/";

export type SendWhatsAppDocumentInput = {
    to: string;               // digits with country code, e.g. 919876543210
    templateName: string;
    document: {
        url: string;          // public / presigned URL MSG91 downloads the PDF from
        fileName: string;
    };
    bodyParams: string[];     // values for {{1}}, {{2}}, ... in the template body
};

// Normalise an Indian mobile number to 91XXXXXXXXXX. Returns null if it doesn't look valid.
export const normaliseWhatsAppNumber = (raw: string | null | undefined): string | null => {
    if (!raw) return null;

    const digits = raw.replace(/\D/g, "").replace(/^0+/, "");

    if (digits.length === 10) return `91${digits}`;
    if (digits.length === 12 && digits.startsWith("91")) return digits;

    return null;
};


export const sendWhatsAppDocument = async (input: SendWhatsAppDocumentInput) => {
    const components: Record<string, unknown> = {
        header_1: {
            type: "document",
            value: input.document.url,
            filename: input.document.fileName,
        },
    };

    input.bodyParams.forEach((value, i) => {
        components[`body_${i + 1}`] = { type: "text", value };
    });

    const { data } = await msg91Client.post(WHATSAPP_BULK_URL, {
        integrated_number: env.MSG91_WHATSAPP_INTEGRATED_NUMBER,
        content_type: "template",
        payload: {
            messaging_product: "whatsapp",
            type: "template",
            template: {
                name: input.templateName,
                language: { code: env.MSG91_WHATSAPP_LANGUAGE, policy: "deterministic" },
                namespace: env.MSG91_WHATSAPP_NAMESPACE,
                to_and_components: [
                    { to: [input.to], components },
                ],
            },
        },
    });

    return data as { request_id?: string; [key: string]: unknown };
};
