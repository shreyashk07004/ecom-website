import { NextResponse } from "next/server";
import { db } from "@/lib/db";

/** Public "Available offers" list. */
export async function GET() {
  const coupons = await db.coupon.findMany({
    where: { isActive: true, OR: [{ validTill: null }, { validTill: { gt: new Date() } }] },
    orderBy: { minOrder: "asc" },
  });
  return NextResponse.json(
    coupons.map((c) => ({ code: c.code, description: c.description, minOrder: c.minOrder, type: c.type, firstOrderOnly: c.firstOrderOnly })),
  );
}
