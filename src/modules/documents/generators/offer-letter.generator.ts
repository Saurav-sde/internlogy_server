import {
    renderPDF,
    loadAssetAsDataURL,
    loadOptionalAssetAsDataURL
} from "./pdf.generator.js";

export interface OfferLetterData {
    referenceNumber: string;
    issueDate: string;

    studentName: string;
    universityRollNumber: string;

    institutionName: string;

    programme: string;
    semester: string | number;

    internshipDomain: string;

    startDate: string;
    endDate: string;
    totalHours: number;

    modeOfInternship: string;
}

// Signature image (transparent PNG works best). If missing, the letter is generated without it.
const SIGNATURE_FILE = "signature.png";

export const generateOfferLetter = async (
    data: OfferLetterData
): Promise<Buffer> => {

    const [backgroundImage, signatureImage] = await Promise.all([
        loadAssetAsDataURL("offer-letter-background.png"),
        loadOptionalAssetAsDataURL(SIGNATURE_FILE)
    ]);

    return await renderPDF("offer-letter.hbs", {
        ...data,
        backgroundImage,
        signatureImage
    });
};
