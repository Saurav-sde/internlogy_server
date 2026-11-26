import express from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware.js';
import { createPayment, validateWebhook, verifyPayment } from './payment.controller.js';
import { validateMiddleware } from '../../middlewares/validate.middleware.js';
import { CreatePaymentRequestSchema } from './payment.validation.js';
import type { Request, Response } from 'express';


const paymentRouter = express.Router();

paymentRouter.post('/create', validateMiddleware(CreatePaymentRequestSchema), authMiddleware, createPayment) 

// raw body parser for this path is mounted in app.ts, before express.json()
paymentRouter.post('/webhook', validateWebhook)


// for verification, we can simply check whether the user is enrolled in that program or not, 
paymentRouter.get('/verify/:programId', authMiddleware, verifyPayment);



export default paymentRouter;