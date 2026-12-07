import { NextResponse } from "next/server";
import { jsonError, parseBody } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { reviewSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Please log in to write a review.", 401);
  const [data, err] = await parseBody(req, reviewSchema);
  if (err) return err;
  const bought = await db.orderItem.findFirst({
    where: { productId: data.productId, order: { userId: user.id, status: { in: ["DELIVERED", "RETURN_REQUESTED", "RETURNED"] } } },
  });
  if (!bought) return jsonError("Only customers who received this product can review it.", 403);
  const existing = await db.review.findFirst({ where: { userId: user.id, productId: data.productId } });
  if (existing) return jsonError("You've already reviewed this product.", 409);
  await db.review.create({ data: { ...data, userId: user.id, isApproved: false } });
  return NextResponse.json({ ok: true });
}
