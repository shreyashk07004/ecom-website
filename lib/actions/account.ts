"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionUser, setSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { canCancel, canReturn, changeOrderStatus, OrderError } from "@/lib/orders";
import type { CartItem } from "@/lib/types";
import { addressSchema, firstError, returnSchema } from "@/lib/validation";

type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

async function me() {
  const u = await getSessionUser();
  if (!u) throw new Error("Please log in");
  return u;
}

const profileSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(60),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
});

export async function updateProfile(input: unknown): Promise<Result> {
  const u = await me();
  const p = profileSchema.safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  const user = await db.user.update({ where: { id: u.id }, data: { name: p.data.name, email: p.data.email || null } });
  await setSession({ id: user.id, phone: user.phone, name: user.name, role: u.role });
  revalidatePath("/account");
  return { ok: true };
}

export async function saveAddress(id: string | null, input: unknown): Promise<Result> {
  const u = await me();
  const p = addressSchema.safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  const { isDefault, ...data } = p.data;
  const count = await db.address.count({ where: { userId: u.id } });
  const makeDefault = !!isDefault || count === 0;
  await db.$transaction(async (tx) => {
    if (makeDefault) await tx.address.updateMany({ where: { userId: u.id }, data: { isDefault: false } });
    if (id) {
      const existing = await tx.address.findFirst({ where: { id, userId: u.id } });
      if (!existing) throw new Error("Address not found");
      await tx.address.update({ where: { id }, data: { ...data, line2: data.line2 || null, landmark: data.landmark || null, ...(makeDefault ? { isDefault: true } : {}) } });
    } else {
      await tx.address.create({ data: { ...data, line2: data.line2 || null, landmark: data.landmark || null, userId: u.id, isDefault: makeDefault } });
    }
  });
  revalidatePath("/account/addresses");
  return { ok: true };
}

export async function deleteAddress(id: string): Promise<Result> {
  const u = await me();
  const a = await db.address.findFirst({ where: { id, userId: u.id } });
  if (!a) return { ok: false, error: "Address not found" };
  await db.address.delete({ where: { id } });
  if (a.isDefault) {
    const next = await db.address.findFirst({ where: { userId: u.id } });
    if (next) await db.address.update({ where: { id: next.id }, data: { isDefault: true } });
  }
  revalidatePath("/account/addresses");
  return { ok: true };
}

export async function setDefaultAddress(id: string): Promise<Result> {
  const u = await me();
  const a = await db.address.findFirst({ where: { id, userId: u.id } });
  if (!a) return { ok: false, error: "Address not found" };
  await db.$transaction([
    db.address.updateMany({ where: { userId: u.id }, data: { isDefault: false } }),
    db.address.update({ where: { id }, data: { isDefault: true } }),
  ]);
  revalidatePath("/account/addresses");
  return { ok: true };
}

export async function cancelOrder(orderId: string): Promise<Result> {
  const u = await me();
  const order = await db.order.findFirst({ where: { id: orderId, userId: u.id } });
  if (!order) return { ok: false, error: "Order not found" };
  if (!canCancel(order.status)) return { ok: false, error: "This order has already been packed and can't be cancelled." };
  try {
    await changeOrderStatus(orderId, "CANCELLED", { note: "Cancelled by customer" });
  } catch (e) {
    return { ok: false, error: e instanceof OrderError ? e.message : "Couldn't cancel" };
  }
  revalidatePath(`/account/orders/${orderId}`);
  return { ok: true };
}

export async function requestReturn(orderId: string, input: unknown): Promise<Result> {
  const u = await me();
  const p = returnSchema.safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  const order = await db.order.findFirst({ where: { id: orderId, userId: u.id }, include: { history: true } });
  if (!order) return { ok: false, error: "Order not found" };
  if (!canReturn(order)) return { ok: false, error: "Returns are possible only within 7 days of delivery." };
  await changeOrderStatus(orderId, "RETURN_REQUESTED", { note: `Return requested: ${p.data.reason}`, returnReason: p.data.reason });
  revalidatePath(`/account/orders/${orderId}`);
  return { ok: true };
}

/** Items to add back to the cart at current prices (only what's still available). */
export async function reorderItems(orderId: string): Promise<Result<{ items: CartItem[]; skipped: number }>> {
  const u = await me();
  const order = await db.order.findFirst({
    where: { id: orderId, userId: u.id },
    include: { items: { include: { variant: { include: { product: true } }, hamper: true } } },
  });
  if (!order) return { ok: false, error: "Order not found" };
  const items: CartItem[] = [];
  let skipped = 0;
  for (const it of order.items) {
    if (it.variant && it.variant.product.isActive && it.variant.stockQty > 0) {
      items.push({ kind: "variant", variantId: it.variant.id, qty: Math.min(it.qty, it.variant.stockQty) });
    } else if (it.hamper && it.hamper.isActive) {
      items.push({ kind: "hamper", hamperId: it.hamper.id, qty: it.qty, giftWrap: it.giftWrap });
    } else skipped++;
  }
  return { ok: true, data: { items, skipped } };
}
