import { NextResponse } from "next/server";
import { parseBody } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { buildQuote, serializeQuote } from "@/lib/cart-server";
import { quoteSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const [data, err] = await parseBody(req, quoteSchema);
  if (err) return err;
  const user = await getSessionUser();
  const quote = await buildQuote(data.items, {
    couponCode: data.couponCode,
    pincode: data.pincode,
    shippingMethod: data.shippingMethod,
    paymentMethod: data.paymentMethod,
    orderGiftWrap: data.orderGiftWrap,
    userId: user?.id,
  });
  return NextResponse.json(serializeQuote(quote));
}
