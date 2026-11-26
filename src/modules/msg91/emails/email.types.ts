import {email, z} from 'zod';

export const CreateEmailTemplateRequestSchema = z.object({
    name: z.string().trim(),
    slug: z.string().trim().optional().nullish,
    subject: z.string(),
    body: z.string()
});


export const SendWelcomeEmailRequestSchema = z.object({
    name: z.string(),
    email: z.string().email(),
    registrationDate: z.string(),
    dashboardUrl: z.string(),
    supportEmail: z.string()
});

export type CreateEmailTemplateInput = z.infer<typeof CreateEmailTemplateRequestSchema>;
export type SendWelcomeEmailInput = z.infer<typeof SendWelcomeEmailRequestSchema>;