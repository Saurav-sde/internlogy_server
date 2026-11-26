// Every program week counts as this many internship hours on offer letters and certificates.
export const HOURS_PER_WEEK = 10;

export const calculateTotalHours = (durationInWeeks: number): number =>
    durationInWeeks * HOURS_PER_WEEK;

// e.g. "21 November 2026" — used on PDFs and in notifications so dates always match
export const formatDocumentDate = (date: Date): string =>
    date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

export const documentFileName = (type: string, certId: string): string =>
    `${type.toLowerCase().replace("_", "-")}-${certId}.pdf`;
