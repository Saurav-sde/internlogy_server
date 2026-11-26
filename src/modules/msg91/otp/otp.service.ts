import { env } from "../../../config/env.js";
import { msg91Client } from "../../../config/msg91.js";
import { ApiError } from "../../../utils/ApiError.js";


export const sendOTP = async(mobile: string) => {
    const data = await msg91Client.post(
        '/otp',
        {},
        {
            params: {
                template_id: env.MSG91_TEMPLATE_ID,
                mobile,
                otp_expiry: '5',
                otp_length: '6'
            }
        }
    );

    if(!data)
        throw new ApiError(500, 'internal server error');

    return data;
}


export const resendOTP = async(mobile: string) => {
    const data = await msg91Client.get(
        '/otp/retry',
        {
            params: {
                authKey: env.MSG91_AUTH_KEY,
                retryType: 'text',
                mobile
            }
        }
    );

    if(!data)
        throw new ApiError(500, 'internal server error');

    return data;
}


export const verifyOTP = async(otp: string, mobile: string) => {
    const data = await msg91Client.get(
        '/otp/verify',
        {
            params: {
                mobile,
                otp
            }
        }
    );

    if(!data)
        throw new ApiError(500, 'internal server error');

    return data;
}