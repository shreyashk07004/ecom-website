import { NextResponse } from "next/server";
import { jsonError, parseBody } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { OrderError, placeOrder } from "@/lib/orders";
import { placeOrderSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Please verify your phone number to place the order.", 401);
  const [data, err] = await parseBody(req, placeOrderSchema);
  if (err) return err;
  try {
    const order = await placeOrder({ ...data, userId: user.id });
    return NextResponse.json({ ok: true, orderId: order.id, orderNumber: order.orderNumber, paymentMethod: order.paymentMethod });
  } catch (e) {
    if (e instanceof OrderError) return jsonError(e.message, 409);
    console.error(e);
    return jsonError("Something went wrong while placing your order. Please try again.", 500);
  }
}
