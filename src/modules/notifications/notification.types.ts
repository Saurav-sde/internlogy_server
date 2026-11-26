

export interface NotificationJobData {
    deliveryId : string,
    recipient: string,
    templateId: string,
    variables: Record<string, unknown>
};


// const jobData: NotificationJobData = {
//   deliveryId: "delivery_123",

//   recipient: "student@example.com",

//   templateId: "ENROLLMENT_SUCCESS",

//   variables: {
//     studentName: "Rahul",
//     programName: "Full Stack Development",
//     offerLetterUrl: "https://example.com/offer.pdf",
//   },
// };