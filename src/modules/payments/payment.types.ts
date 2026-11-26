interface RazorpayPaymentBase {
    id: string;
    entity: "payment";
    amount: number;
    currency: string;
    status: string;
    order_id: string | null;
    method: string;
    captured: boolean;
    created_at: number;
}

export interface RazorpayFailedPayment extends RazorpayPaymentBase {
    status: "failed";
    error_code: string;
    error_description: string;
    error_source?: string | null;
    error_step?: string | null;
    error_reason?: string | null;
}

export interface RazorpayCapturedPayment extends RazorpayPaymentBase {
    status: "captured";
    captured: true;
}

export type RazorpayPayment = RazorpayFailedPayment | RazorpayCapturedPayment;

interface RazorpayWebhookBase {
    entity: "event";
    account_id: string;
    contains: string[];
    created_at: number;
}

export interface PaymentFailedWebhook extends RazorpayWebhookBase {
    event: "payment.failed";
    payload: {
        payment: {
            entity: RazorpayFailedPayment;
        };
    };
}

export interface PaymentCapturedWebhook extends RazorpayWebhookBase {
    event: "payment.captured";
    payload: {
        payment: {
            entity: RazorpayCapturedPayment;
        };
    };
}

export type RazorpayWebhook = PaymentFailedWebhook | PaymentCapturedWebhook;
