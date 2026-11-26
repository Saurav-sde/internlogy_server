import type { CreateEmailTemplateInput, SendWelcomeEmailInput } from "./email.types.js";
import { ApiError } from "../../../utils/ApiError.js";
import { msg91Client } from "../../../config/msg91.js";
import { env } from "../../../config/env.js";


export const createEmailTemplate = async(input: CreateEmailTemplateInput) => {
    const data = await msg91Client.post(
        '/email/templates',
        input,
        {
            headers: {
                Accept: 'application/json'
            }
        }
    );

    if(!data)
        throw new ApiError(400, 'bad request');

    return data;
};



export const getEmailTemplates = async() => {
    const data = await msg91Client.get(
        '/email/templates',
        {
            params: {
                with: 'versions',
                per_page: '20',
                page: '1',
                status_id: '2',
                keyword: '',
                search_in: 'name'
            }
        }
    )

    if(!data)
        throw new ApiError(400, 'bad request');

    return data;
}




export const sendEmail = async(input: any) => {
    const data = await msg91Client.post(
        '/email/send',
        input,
        {
            headers: {
                Accept: 'application/json'
            }
        }
    );


    if(!data)
        throw new ApiError(401, 'unauthorised');

    return data;
}



export const sendWelcomeEmail = async(input: SendWelcomeEmailInput) => {
    const body = {
        recipients: [
            {
                to: [
                    {
                        email: input.email,
                        name: input.name
                    },
                ],
                variables: {
                    name: input.name,
                    email: input.email,
                    registration_date: input.registrationDate,
                    dashboard_url: input.dashboardUrl,
                    support_email: input.supportEmail
                }
            }
        ],

        from: {
            email: 'no-reply@internlogy.com'
        },
        domain: 'internlogy.com',
        template_id: env.MSG91_WELCOME_EMAIL_TEMPLATE_ID
    }

    const data = await msg91Client.post(
        '/email/send',
        body,
    );

    if(!data)
        throw new ApiError(500, 'internal server error');

    return data;
}


type EmailAttachment = {
    url: string;        // public / presigned URL MSG91 downloads the file from
    fileName: string;
};

type SendTemplateEmailInput = {
    to: { email: string; name: string };
    templateId: string;
    variables: Record<string, string>;
    attachments?: EmailAttachment[];
};

const sendTemplateEmail = async (input: SendTemplateEmailInput) => {
    const body = {
        recipients: [
            {
                to: [input.to],
                variables: input.variables,
            },
        ],
        from: { email: env.MSG91_EMAIL_FROM },
        domain: env.MSG91_EMAIL_DOMAIN,
        template_id: input.templateId,
        ...(input.attachments?.length
            ? { attachments: input.attachments.map((a) => ({ filePath: a.url, fileName: a.fileName })) }
            : {}),
    };

    const { data } = await msg91Client.post('/email/send', body);
    return data as { data?: { unique_id?: string }; [key: string]: unknown };
};


// Uses the EnrollmentConfirmationEmail template + offer letter PDF attached
export const sendEnrollmentEmail = async (input: {
    email: string;
    name: string;
    programName: string;
    enrollmentId: string;
    startDate: string;
    duration: string;
    enrollmentDate: string;
    dashboardUrl: string;
    attachment: EmailAttachment;
}) => {
    return sendTemplateEmail({
        to: { email: input.email, name: input.name },
        templateId: env.MSG91_OFFER_LETTER_EMAIL_TEMPLATE_ID,
        variables: {
            name: input.name,
            program_name: input.programName,
            enrollment_id: input.enrollmentId,
            start_date: input.startDate,
            duration: input.duration,
            enrollment_date: input.enrollmentDate,
            dashboard_url: input.dashboardUrl,
            support_email: env.SUPPORT_EMAIL,
        },
        attachments: [input.attachment],
    });
};


// Uses the ProgramCompletionEmail template + certificate PDF attached
export const sendCertificateEmail = async (input: {
    email: string;
    name: string;
    programName: string;
    completionDate: string;
    certificateId: string;
    verificationUrl: string;
    attachment: EmailAttachment;
}) => {
    return sendTemplateEmail({
        to: { email: input.email, name: input.name },
        templateId: env.MSG91_CERTIFICATE_EMAIL_TEMPLATE_ID,
        variables: {
            name: input.name,
            program_name: input.programName,
            completion_date: input.completionDate,
            certificate_id: input.certificateId,
            certificate_verification_url: input.verificationUrl,
            support_email: env.SUPPORT_EMAIL,
        },
        attachments: [input.attachment],
    });
};


export const sendOTPemail = async(input: any) => {

}

