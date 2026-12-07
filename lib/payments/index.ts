import "server-only";
import crypto from "node:crypto";

export type CreatePaymentResult =
  | { provider: "mock"; orderId: string; amount: number }
  | { provider: "razorpay"; orderId: string; amount: number; razorpayOrderId: string; keyId: string };

export type VerifyInput = {
  orderId: string;
  /** mock: "success" | "failure"; razorpay: the handler payload */
  mockOutcome?: "success" | "failure";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
};

export type VerifyResult = { ok: true; reference: string } | { ok: false; error: string };

export interface PaymentProvider {
  readonly name: "mock" | "razorpay";
  createPayment(order: { id: string; orderNumber: string; total: number }): Promise<CreatePaymentResult>;
  verifyPayment(input: VerifyInput): Promise<VerifyResult>;
}

/** Default demo provider: the payment screen is rendered by the app itself. */
export class MockPaymentProvider implements PaymentProvider {
  readonly name = "mock" as const;
  async createPayment(order: { id: string; total: number }): Promise<CreatePaymentResult> {
    return { provider: "mock", orderId: order.id, amount: order.total };
  }
  async verifyPayment(input: VerifyInput): Promise<VerifyResult> {
    if (input.mockOutcome === "success") {
      return { ok: true, reference: `MOCK-${crypto.randomBytes(5).toString("hex").toUpperCase()}` };
    }
    return { ok: false, error: "Payment was declined by the bank (simulated failure)." };
  }
}

/** Razorpay test-mode provider, enabled automatically when keys are present. */
export class RazorpayProvider implements PaymentProvider {
  readonly name = "razorpay" as const;
  constructor(
    private keyId: string,
    private keySecret: string,
  ) {}

  async createPayment(order: { id: string; orderNumber: string; total: number }): Promise<CreatePaymentResult> {
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64"),
      },
      body: JSON.stringify({ amount: order.total * 100, currency: "INR", receipt: order.orderNumber }),
    });
    if (!res.ok) throw new Error(`Razorpay order creation failed (${res.status})`);
    const data = (await res.json()) as { id: string };
    return { provider: "razorpay", orderId: order.id, amount: order.total, razorpayOrderId: data.id, keyId: this.keyId };
  }

  async verifyPayment(input: VerifyInput): Promise<VerifyResult> {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = input;
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return { ok: false, error: "Payment was not completed." };
    }
    const expected = crypto
      .createHmac("sha256", this.keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(razorpaySignature);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return { ok: false, error: "Payment signature verification failed." };
    }
    return { ok: true, reference: razorpayPaymentId };
  }
}

export function getPaymentProvider(): PaymentProvider {
  const id = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (id && secret) return new RazorpayProvider(id, secret);
  return new MockPaymentProvider();
}
