import type { Request, Response } from "express";
import * as paymentService from './payment.service.js';
import { sendResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";
import type { CreatePaymentInput } from "./payment.validation.js";
import prisma from "../../config/prisma.js";




export const createPayment = async (req: Request, res: Response) => {
    const body = req.body as CreatePaymentInput;
    const order = await paymentService.createPayment(body, Number(req.user?.id));
    return sendResponse (
        res,
        200,
        order,
        'order id created successfully'
    )
}



export const validateWebhook = async (req: Request, res: Response) => {
    const webhookSignature = req.get("X-Razorpay-Signature");
    if(!webhookSignature)
        throw new ApiError(400, 'webhook signature is missing');

    const eventId = req.get("X-Razorpay-Event-Id");
    if(!eventId)
        throw new ApiError(400, 'webhook event id is missing');

    // app.ts mounts express.raw() for this path, so the body is the exact bytes Razorpay signed
    if(!Buffer.isBuffer(req.body))
        throw new ApiError(400, 'webhook body must be raw JSON');

    const result = await paymentService.validateWebhook(req.body.toString("utf8"), webhookSignature, eventId);
    return sendResponse(
        res,
        200,
        result ?? { ignored: true },
        'webhook processed'
    );
}


export const verifyPayment = async(req: Request, res: Response) => {

    const userId = req.user?.id;
    const {programId} = req.params;

    if(!userId || !programId)
            throw new ApiError(404, 'id is missing');

    const enroll = await prisma.enrollment.findUnique({
        where: {
            userId_programId: {
                userId,
                programId: Number(programId)
            }
        }
    });

    if(!enroll)
        throw new ApiError(404, "user is not enrolled in this program");

    return sendResponse(
        res,
        200,
        enroll,
        'payment verified successfully'
    );
}



/*
    {
        webhookSignature,
        paymentDetails: {
            order_id
        },
        event: 'captured' | 'failed'
    }

*/
