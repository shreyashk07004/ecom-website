import { NextResponse } from "next/server";
import { jsonError, parseBody } from "@/lib/api";
import { db } from "@/lib/db";
import { notifySchema } from "@/lib/validation";

export async function POST(req: Request) {
  const [data, err] = await parseBody(req, notifySchema);
  if (err) return err;
  const v = await db.productVariant.findUnique({ where: { id: data.variantId } });
  if (!v) return jsonError("Product not found", 404);
  await db.stockNotification.create({ data: { variantId: v.id, phone: data.phone } });
  return NextResponse.json({ ok: true });
}
