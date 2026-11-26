import QRCode from "qrcode";
import { env } from "../../../config/env.js";

export const generateQR = async (
    certificateNumber: string
): Promise<string> => {

    const verificationUrl =
        `${env.BACKEND_URL}/api/v1/documents/verify/` +
        encodeURIComponent(certificateNumber);

    return await QRCode.toDataURL(verificationUrl, {
        width: 400,
        margin: 1,
        errorCorrectionLevel: "H"
    });
};