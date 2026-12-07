"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { changeOrderStatus, OrderError } from "@/lib/orders";
import type { OrderStatus } from "@/lib/types";
import { couponSchema, firstError, hamperInputSchema, productInputSchema, settingsSchema, statusUpdateSchema, zoneSchema } from "@/lib/validation";
import { z } from "zod";

type Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

async function guard(): Promise<Result | null> {
  try {
    await assertAdmin();
    return null;
  } catch {
    return { ok: false, error: "Admins only" };
  }
}

/** Storefront pages read live data; refresh every cached route segment. */
const refreshAll = () => revalidatePath("/", "layout");

const prismaMsg = (e: unknown, fallback: string) => {
  const m = e instanceof Error ? e.message : "";
  if (m.includes("Unique constraint")) return m.includes("sku") ? "That SKU is already used" : m.includes("code") ? "That code already exists" : "That slug is already used";
  return e instanceof OrderError ? e.message : fallback;
};

// ─── Products ────────────────────────────────────────────────────────────────

export async function saveProduct(id: string | null, input: unknown): Promise<Result<{ id: string }>> {
  const g = await guard();
  if (g) return g;
  const p = productInputSchema.safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  const { variants, images, tags, ...rest } = p.data;
  if (variants.some((v) => v.price > v.mrp)) return { ok: false, error: "Price can't be higher than MRP" };
  try {
    const saved = await db.$transaction(async (tx) => {
      const data = { ...rest, images: JSON.stringify(images), tags: JSON.stringify(tags) };
      const product = id ? await tx.product.update({ where: { id }, data }) : await tx.product.create({ data });
      const keep = variants.filter((v) => v.id).map((v) => v.id!);
      // Variants removed in the editor: delete those never ordered, zero the stock of the rest.
      const removed = await tx.productVariant.findMany({ where: { productId: product.id, id: { notIn: keep } }, include: { _count: { select: { orderItems: true, hamperItems: true } } } });
      for (const r of removed) {
        if (r._count.orderItems === 0 && r._count.hamperItems === 0) await tx.productVariant.delete({ where: { id: r.id } });
        else await tx.productVariant.update({ where: { id: r.id }, data: { stockQty: 0 } });
      }
      for (const v of variants) {
        const { id: vid, ...vd } = v;
        if (vid) await tx.productVariant.update({ where: { id: vid }, data: vd });
        else await tx.productVariant.create({ data: { ...vd, productId: product.id } });
      }
      return product;
    });
    refreshAll();
    return { ok: true, data: { id: saved.id } };
  } catch (e) {
    return { ok: false, error: prismaMsg(e, "Couldn't save the product") };
  }
}

export async function setProductsActive(ids: string[], isActive: boolean): Promise<Result> {
  const g = await guard();
  if (g) return g;
  await db.product.updateMany({ where: { id: { in: ids } }, data: { isActive } });
  refreshAll();
  return { ok: true };
}

export async function deleteProduct(id: string): Promise<Result> {
  const g = await guard();
  if (g) return g;
  const ordered = await db.orderItem.count({ where: { variant: { productId: id } } });
  if (ordered > 0) {
    await db.product.update({ where: { id }, data: { isActive: false } });
    refreshAll();
    return { ok: true, data: undefined };
  }
  await db.product.delete({ where: { id } });
  refreshAll();
  return { ok: true };
}

// ─── Inventory ───────────────────────────────────────────────────────────────

const inventorySchema = z.array(
  z.object({ id: z.string(), price: z.coerce.number().int().min(1), mrp: z.coerce.number().int().min(1), stockQty: z.coerce.number().int().min(0) }),
);

export async function saveInventory(input: unknown): Promise<Result<{ count: number }>> {
  const g = await guard();
  if (g) return g;
  const p = inventorySchema.safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  const bad = p.data.find((r) => r.price > r.mrp);
  if (bad) return { ok: false, error: "Price can't be higher than MRP" };
  await db.$transaction(p.data.map(({ id, ...d }) => db.productVariant.update({ where: { id }, data: d })));
  refreshAll();
  return { ok: true, data: { count: p.data.length } };
}

// ─── Hampers ─────────────────────────────────────────────────────────────────

export async function saveHamper(id: string | null, input: unknown): Promise<Result<{ id: string }>> {
  const g = await guard();
  if (g) return g;
  const p = hamperInputSchema.safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  const { items, ...data } = p.data;
  if (data.price > data.mrp) return { ok: false, error: "Price can't be higher than MRP" };
  try {
    const h = await db.$transaction(async (tx) => {
      const hamper = id ? await tx.hamper.update({ where: { id }, data }) : await tx.hamper.create({ data });
      await tx.hamperItem.deleteMany({ where: { hamperId: hamper.id } });
      await tx.hamperItem.createMany({ data: items.map((i) => ({ ...i, hamperId: hamper.id })) });
      return hamper;
    });
    refreshAll();
    return { ok: true, data: { id: h.id } };
  } catch (e) {
    return { ok: false, error: prismaMsg(e, "Couldn't save the hamper") };
  }
}

// ─── Orders ──────────────────────────────────────────────────────────────────

export async function updateOrderStatus(orderId: string, input: unknown): Promise<Result> {
  const g = await guard();
  if (g) return g;
  const p = statusUpdateSchema.safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  try {
    await changeOrderStatus(orderId, p.data.status as OrderStatus, p.data);
  } catch (e) {
    return { ok: false, error: prismaMsg(e, "Couldn't update the order") };
  }
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  return { ok: true };
}

export async function bulkAdvance(orderIds: string[], status: OrderStatus): Promise<Result<{ done: number; failed: number }>> {
  const g = await guard();
  if (g) return g;
  let done = 0,
    failed = 0;
  for (const id of orderIds) {
    try {
      await changeOrderStatus(id, status, { note: "Bulk update" });
      done++;
    } catch {
      failed++;
    }
  }
  revalidatePath("/admin/orders");
  revalidatePath("/admin/packing");
  return { ok: true, data: { done, failed } };
}

export async function markRefunded(orderId: string): Promise<Result> {
  const g = await guard();
  if (g) return g;
  const o = await db.order.findUnique({ where: { id: orderId } });
  if (!o) return { ok: false, error: "Order not found" };
  if (o.paymentStatus !== "PAID") return { ok: false, error: "Only paid orders can be refunded" };
  await db.$transaction([
    db.order.update({ where: { id: orderId }, data: { paymentStatus: "REFUNDED" } }),
    db.orderStatusHistory.create({ data: { orderId, status: o.status, note: "Refund issued" } }),
  ]);
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

export async function saveOrderNote(orderId: string, notes: string): Promise<Result> {
  const g = await guard();
  if (g) return g;
  await db.order.update({ where: { id: orderId }, data: { notes: notes.slice(0, 500) || null } });
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

// ─── Reviews ─────────────────────────────────────────────────────────────────

async function recomputeRating(productId: string) {
  const agg = await db.review.aggregate({ where: { productId, isApproved: true }, _avg: { rating: true }, _count: true });
  await db.product.update({ where: { id: productId }, data: { avgRating: Math.round((agg._avg.rating ?? 0) * 10) / 10, reviewCount: agg._count } });
}

export async function moderateReview(id: string, action: "approve" | "hide" | "delete"): Promise<Result> {
  const g = await guard();
  if (g) return g;
  const r = await db.review.findUnique({ where: { id } });
  if (!r) return { ok: false, error: "Review not found" };
  if (action === "delete") await db.review.delete({ where: { id } });
  else await db.review.update({ where: { id }, data: { isApproved: action === "approve" } });
  await recomputeRating(r.productId);
  refreshAll();
  return { ok: true };
}

// ─── Coupons ─────────────────────────────────────────────────────────────────

export async function saveCoupon(originalCode: string | null, input: unknown): Promise<Result> {
  const g = await guard();
  if (g) return g;
  const p = couponSchema.safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  const d = p.data;
  if (d.type === "PERCENT" && (d.value < 1 || d.value > 90)) return { ok: false, error: "Percent must be between 1 and 90" };
  if (d.type === "FLAT" && d.value < 1) return { ok: false, error: "Enter a discount amount" };
  const data = { ...d, value: d.type === "FREE_SHIPPING" ? 0 : d.value, maxDiscount: d.maxDiscount || null, usageLimit: d.usageLimit || null, validTill: d.validTill ? new Date(`${d.validTill}T23:59:59+05:30`) : null };
  try {
    if (originalCode) {
      if (originalCode !== d.code) return { ok: false, error: "Coupon codes can't be renamed. Create a new one instead." };
      await db.coupon.update({ where: { code: originalCode }, data });
    } else await db.coupon.create({ data });
  } catch (e) {
    return { ok: false, error: prismaMsg(e, "Couldn't save the coupon") };
  }
  revalidatePath("/admin/coupons");
  return { ok: true };
}

export async function toggleCoupon(code: string, isActive: boolean): Promise<Result> {
  const g = await guard();
  if (g) return g;
  await db.coupon.update({ where: { code }, data: { isActive } });
  revalidatePath("/admin/coupons");
  return { ok: true };
}

export async function deleteCoupon(code: string): Promise<Result> {
  const g = await guard();
  if (g) return g;
  const used = await db.order.count({ where: { couponCode: code } });
  if (used) await db.coupon.update({ where: { code }, data: { isActive: false } });
  else await db.coupon.delete({ where: { code } });
  revalidatePath("/admin/coupons");
  return { ok: true };
}

// ─── Enquiries ───────────────────────────────────────────────────────────────

export async function setEnquiryHandled(id: string, handled: boolean): Promise<Result> {
  const g = await guard();
  if (g) return g;
  await db.enquiry.update({ where: { id }, data: { handled } });
  revalidatePath("/admin/enquiries");
  return { ok: true };
}

// ─── Settings ────────────────────────────────────────────────────────────────

export async function saveSettings(input: unknown): Promise<Result> {
  const g = await guard();
  if (g) return g;
  const p = settingsSchema.safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  await db.settings.upsert({ where: { id: 1 }, create: { id: 1, ...p.data }, update: p.data });
  refreshAll();
  return { ok: true };
}

export async function setStoreOpen(storeOpen: boolean): Promise<Result> {
  const g = await guard();
  if (g) return g;
  await db.settings.upsert({ where: { id: 1 }, create: { id: 1, storeOpen }, update: { storeOpen } });
  refreshAll();
  return { ok: true };
}

export async function saveZones(input: unknown): Promise<Result> {
  const g = await guard();
  if (g) return g;
  const p = z.array(zoneSchema).safeParse(input);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  await db.$transaction(
    p.data.map(({ id, ...d }) =>
      db.shippingZone.update({ where: { id }, data: { ...d, pincodePrefixes: d.pincodePrefixes.replace(/\s+/g, ""), expressFee: d.expressFee ?? null, expressDays: d.expressDays || null } }),
    ),
  );
  refreshAll();
  return { ok: true };
}
