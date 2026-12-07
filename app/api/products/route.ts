import { NextResponse } from "next/server";
import { productCardInclude, toCard } from "@/lib/catalog";
import { db } from "@/lib/db";

/** Product cards by id (used by the wishlist page). */
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, 100);
  if (!ids.length) return NextResponse.json([]);
  const products = await db.product.findMany({ where: { id: { in: ids }, isActive: true }, include: productCardInclude });
  return NextResponse.json(products.map(toCard));
}
