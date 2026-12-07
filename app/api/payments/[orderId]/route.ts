import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPaymentProvider } from "@/lib/payments";

const body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create") }),
  z.object({
    action: z.literal("verify"),
    mockOutcome: z.enum(["success", "failure"]).optional(),
    method: z.enum(["UPI", "CARD", "NETBANKING"]).optional(),
    razorpayOrderId: z.string().optional(),
    razorpayPaymentId: z.string().optional(),
    razorpaySignature: z.string().optional(),
  }),
]);

export async function POST(req: Request, ctx: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await ctx.params;
  const user = await getSessionUser();
  if (!user) return jsonError("Please log in", 401);
  const order = await db.order.findFirst({ where: { id: orderId, userId: user.id } });
  if (!order) return jsonError("Order not found", 404);
  if (order.paymentMethod === "COD") return jsonError("This is a Cash on Delivery order.");
  if (order.paymentStatus === "PAID") return NextResponse.json({ ok: true, alreadyPaid: true });
  if (order.status === "CANCELLED") return jsonError("This order was cancelled.");

  const [data, err] = await parseBody(req, body);
  if (err) return err;
  const provider = getPaymentProvider();

  if (data.action === "create") {
    try {
      return NextResponse.json(await provider.createPayment(order));
    } catch (e) {
      console.error(e);
      return jsonError("Couldn't start the payment. Please try again.", 502);
    }
  }

  const result = await provider.verifyPayment({ orderId, ...data });
  if (result.ok) {
    await db.$transaction([
      db.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: "PAID",
          paymentRef: result.reference,
          status: order.status === "PLACED" ? "CONFIRMED" : order.status,
          ...(data.method ? { paymentMethod: data.method } : {}),
        },
      }),
      db.orderStatusHistory.create({ data: { orderId, status: "CONFIRMED", note: `Payment received (${result.reference})` } }),
    ]);
    return NextResponse.json({ ok: true });
  }
  await db.order.update({ where: { id: orderId }, data: { paymentStatus: "FAILED" } });
  return NextResponse.json({ ok: false, error: result.error });
}
