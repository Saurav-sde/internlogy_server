import {z} from 'zod';



export const CreatePaymentRequestSchema = z.object({
    programId: z.number(),
    notes: z.object({
        name: z.string().trim(),
        email: z.string().email().trim(),
    })
});


export type CreatePaymentInput = z.infer<typeof CreatePaymentRequestSchema>;

/*
    programId: // take this from frontend
    amount: Number(order.amount), // never take it from frontend
    currency: order.currency ?? "INR",
    receipt: order.receipt!,
    status: "CREATED",
    notes: order.notes ?? {}
*/