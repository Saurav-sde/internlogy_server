import {z} from 'zod';
import 'dotenv/config';

const envSchema = z.object({

    BACKEND_PORT: z.string(),

    DATABASE_URL: z.string().url(),
    GOOGLE_CLIENT_ID: z.string(),
    GOOGLE_CLIENT_SECRET: z.string(),
    GOOGLE_CALLBACK_URL: z.string().url(),

    FRONTEND_URL: z.string().url(),
    BACKEND_URL: z.string().url(),

    JWT_SECRET: z.string().min(1),

    REDIS_PORT: z.string(),
    REDIS_HOST: z.string(),
    REDIS_PASSWORD: z.string(),


    RAZORPAY_KEY_ID: z.string(),
    RAZORPAY_KEY_SECRET: z.string(),
    RAZORPAY_WEBHOOK_SECRET: z.string(),

    MSG91_AUTH_KEY: z.string(),
    MSG91_TEMPLATE_ID: z.string(),
    MSG91_WELCOME_EMAIL_TEMPLATE_ID: z.string(),
    MSG91_EMAIL_VERIFICATION_TEMPLATE_ID: z.string(),

    // document notifications (email templates = EnrollmentConfirmationEmail / ProgramCompletionEmail)
    MSG91_EMAIL_FROM: z.string().email().default("no-reply@internlogy.com"),
    MSG91_EMAIL_DOMAIN: z.string().default("internlogy.com"),
    MSG91_OFFER_LETTER_EMAIL_TEMPLATE_ID: z.string(),
    MSG91_CERTIFICATE_EMAIL_TEMPLATE_ID: z.string(),
    SUPPORT_EMAIL: z.string().email().default("support@internlogy.com"),

    // WhatsApp (Meta-approved templates with a DOCUMENT header + body variables)
    MSG91_WHATSAPP_INTEGRATED_NUMBER: z.string(),
    MSG91_WHATSAPP_NAMESPACE: z.string(),
    MSG91_WHATSAPP_LANGUAGE: z.string().default("en"),
    MSG91_WHATSAPP_OFFER_LETTER_TEMPLATE: z.string(),
    MSG91_WHATSAPP_CERTIFICATE_TEMPLATE: z.string(),


    CERTIFICATE_SECRET: z.string(),


    AWS_ACCESS_KEY_ID: z.string(),
    AWS_SECRET_ACCESS_KEY: z.string(),
    AWS_REGION: z.string(),
    AWS_S3_BUCKET: z.string()
})

const result = envSchema.safeParse(process.env);
if (!result.success) {
    console.error("Invalid environment variables:", result.error.flatten());
    throw new Error("Environment variable validation failed");
}
export const env = result.data;

