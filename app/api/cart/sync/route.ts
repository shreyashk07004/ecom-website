import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseJson } from "@/lib/format";
import type { CartItem } from "@/lib/types";
import { cartItemsSchema } from "@/lib/validation";

const body = z.object({ items: cartItemsSchema });
const key = (i: CartItem) => (i.kind === "variant" ? `v:${i.variantId}` : `h:${i.hamperId}`);

/** Merge the local cart into the saved account cart (on login). */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Not logged in", 401);
  const [data, err] = await parseBody(req, body);
  if (err) return err;
  const saved = await db.cart.findUnique({ where: { userId: user.id } });
  const merged: CartItem[] = parseJson<CartItem[]>(saved?.items, []);
  for (const item of data.items) {
    const i = merged.findIndex((m) => key(m) === key(item));
    if (i >= 0) merged[i] = { ...merged[i], qty: Math.max(merged[i].qty, item.qty) } as CartItem;
    else merged.push(item);
  }
  const valid = cartItemsSchema.safeParse(merged);
  const items = valid.success ? valid.data : data.items;
  await db.cart.upsert({ where: { userId: user.id }, create: { userId: user.id, items: JSON.stringify(items) }, update: { items: JSON.stringify(items) } });
  return NextResponse.json({ items });
}

/** Save the current cart. */
export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user) return jsonError("Not logged in", 401);
  const [data, err] = await parseBody(req, body);
  if (err) return err;
  await db.cart.upsert({ where: { userId: user.id }, create: { userId: user.id, items: JSON.stringify(data.items) }, update: { items: JSON.stringify(data.items) } });
  return NextResponse.json({ ok: true });
}
