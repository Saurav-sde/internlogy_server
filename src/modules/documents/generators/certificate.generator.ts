import {
    renderPDF,
    loadAssetAsDataURL,
    loadOptionalAssetAsDataURL
} from "./pdf.generator.js";

import { generateQR } from "../utils/generate-qr.js";

export interface CertificateData {
    certificateNumber: string;
    issueDate: string;

    studentName: string;

    internshipDomain: string;

    startDate: string;
    endDate: string;

    totalHours: number;
}

// Drop a script font with this name into assets/ (e.g. Great Vibes from Google Fonts).
// If it is missing, the template falls back to the system cursive font.
const SCRIPT_FONT_FILE = "certificate-script.ttf";

export const generateCertificate = async (
    data: CertificateData
): Promise<Buffer> => {

    const [backgroundImage, scriptFont, qrCode] = await Promise.all([
        loadAssetAsDataURL("certificate-background.png"),
        loadOptionalAssetAsDataURL(SCRIPT_FONT_FILE),
        generateQR(data.certificateNumber)
    ]);

    return await renderPDF("certificate.hbs", {
        ...data,
        backgroundImage,
        scriptFont,
        qrCode
    });
};
