import { validateWebhookSignature } from "razorpay/dist/utils/razorpay-utils.js";
import { env } from "../../config/env.js";
import prisma from "../../config/prisma.js";
import { razorpay } from "../../config/razorpay.js";
import { ApiError } from "../../utils/ApiError.js";
import { getProgram } from "../programs/program.service.js";
import type { CreatePaymentInput } from "./payment.validation.js";
import type { RazorpayWebhook } from "./payment.types.js";
import { queueOfferLetter } from "../documents/document.service.js";
import { Prisma } from "../../generated/prisma/client.js";



export const createPayment = async(input: CreatePaymentInput, userId: number) => {

    // first check whether the program exists or not
    const program = await getProgram(input.programId);

    // check whether the current user is already enrolled in this program, i.e for this program user has already completed/captured the payment 
    const isUserEnrolled = await prisma.enrollment.findUnique({
        where: {
            userId_programId: {
                userId: userId,
                programId: input.programId
            }
        }
    })

    if(isUserEnrolled) {
        console.log('alredy enrolled');
        throw new ApiError(409, 'user is already enrolled in this program');
    }

    // convert amount in paise
    const amountInPaise = Math.round(Number(program.fees) * 100);
    if (!Number.isSafeInteger(amountInPaise) || amountInPaise <= 0) {
        throw new ApiError(400, "Invalid program fees");
    }

    // generate a unique receipt
    const receipt = crypto.randomUUID();

    // create a razorpay notes
    const notes = {
        ...input.notes,
        userId: String(userId),
        programId: String(program.id)
    }

    // create an order
    const order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt,
        notes
    });

    // save the order info in the db
    console.log(order);
    const payment = await prisma.payment.create({
        data: {
            userId,
            programId: program.id,
            orderId: order.id,
            amount: Number(order.amount),
            currency: order.currency ?? "INR",
            receipt,
            status: "CREATED",
            notes
        }
    });

    // return the order details to frontend
    return {
        payment,
        razorpayOrder: {
            id: order.id,
            amount: order.amount,
            currency: order.currency,
            receipt: order.receipt,
        },
        keyId: env.RAZORPAY_KEY_ID
    };
}
// check for this:  prevent multiple pending orders



export const validateWebhook = async(rawBody: string, signature: string, eventId: string) => {

    // verify signature
    const iswebhookvalid = validateWebhookSignature(
        rawBody,
        signature,
        env.RAZORPAY_WEBHOOK_SECRET
    );

    if(!iswebhookvalid)
        throw new ApiError(400, 'Invalid webhook signature');
    console.log('valid Webhook signature');


    // process only the event we support
    const input = JSON.parse(rawBody) as RazorpayWebhook;
    if(!["payment.captured", "payment.failed"].includes(input.event))
        return { ignored: true };

    const paymentDetails = input.payload.payment.entity;
    if(!paymentDetails || !paymentDetails.order_id || !paymentDetails.status)
        throw new ApiError(400, 'payment details are missing');

    const razorpayOrderId = paymentDetails.order_id;

    try {
        await processWebhookEvent(input, eventId, razorpayOrderId, paymentDetails);
        return { duplicate: false };
    } catch (error) {
        // Razorpay re-sends webhooks. A second delivery hits the unique eventId and must be
        // answered with 200, otherwise Razorpay keeps retrying it.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            const alreadyProcessed = await prisma.webhookEvent.findUnique({ where: { eventId } });
            if (alreadyProcessed) {
                console.log(`Duplicate webhook ${eventId} ignored`);
                return { duplicate: true };
            }
        }
        throw error;
    }
}


const processWebhookEvent = async (
    input: RazorpayWebhook,
    eventId: string,
    razorpayOrderId: string,
    paymentDetails: RazorpayWebhook["payload"]["payment"]["entity"]
) => {
    await prisma.$transaction(async (tx) => {

        // De duplicate the webhook event
        await tx.webhookEvent.create({
            data: {
                eventId,
                eventType: input.event
            }
        });

        // fetch payment using Razorpay order Id
        const payment = await tx.payment.findUnique({
            where: {
                orderId: razorpayOrderId
            },
            include: {
                user: true,
                program: true
            }
        });
        console.log("payment is fetched: " , payment)

        if (!payment) {
            throw new ApiError(404, "Payment record not found");
        }


        // Handle payment status
        if (input.event === "payment.failed") {
            // Never downgrade an already successful payment.
            if (payment.status !== "CAPTURED") {
                await tx.payment.update({
                    where: { id: payment.id },
                    data: { status: "FAILED" },
                });
            }

            return;
        }


         // Validate successful payment
        if (paymentDetails.status !== "captured") {
            throw new ApiError(400, "Payment is not captured");
        }


        // 7. Update payment
        await tx.payment.update({
            where: { id: payment.id },
            data: {
                status: "CAPTURED",
                paymentId: paymentDetails.id,
            },
        });
        console.log('status of payment is updated to captured')


        // create Enrollment
        const enrollment = await tx.enrollment.upsert({
            where: {
                userId_programId: {
                    userId: payment.userId,
                    programId: payment.programId
                }
            },
            create: {
                userId: payment.userId,
                programId: payment.programId
            },
            update: {}
        });
        console.log('user is enrolled in the program', enrollment)


        // create the offer letter record + its generation event
        await queueOfferLetter(tx, {
            enrollmentId: enrollment.id,
            recipientName: payment.user.name ?? "",
            programTitle: payment.program.title,
        });
        console.log('queued for offer letter generation and notifications');

    });
}


