import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { buildQuote } from "./cart-server";
import { lookupPincode } from "./shipping";
import type { AddressSnapshot, CartItem, OrderStatus, PaymentMethod, ShippingMethod } from "./types";
import type { AddressInput } from "./validation";

export class OrderError extends Error {}

type Tx = Prisma.TransactionClient;

async function nextOrderNumber(tx: Tx): Promise<string> {
  const all = await tx.order.findMany({ select: { orderNumber: true } });
  let max = 1000;
  for (const o of all) {
    const n = parseInt(o.orderNumber.replace(/\D/g, ""), 10);
    if (!Number.isNaN(n) && n > max) max = n;
  }
  return `KC-${max + 1}`;
}

export type PlaceOrderInput = {
  userId: string;
  items: CartItem[];
  addressId?: string | null;
  address?: AddressInput | null;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  couponCode?: string | null;
  isGift: boolean;
  giftMessage?: string | null;
  orderGiftWrap?: boolean;
  notes?: string | null;
};

/** Places an order: re-prices everything server-side, checks + decrements stock in one transaction. */
export async function placeOrder(input: PlaceOrderInput) {
  // Resolve the address (saved one, or a new one that we save to the account).
  let address: AddressSnapshot;
  if (input.addressId) {
    const a = await db.address.findFirst({ where: { id: input.addressId, userId: input.userId } });
    if (!a) throw new OrderError("Please choose a delivery address.");
    address = { name: a.name, phone: a.phone, line1: a.line1, line2: a.line2, landmark: a.landmark, city: a.city, state: a.state, pincode: a.pincode };
  } else if (input.address) {
    const a = input.address;
    if (!lookupPincode(a.pincode)) throw new OrderError("We couldn't recognise that pincode.");
    const count = await db.address.count({ where: { userId: input.userId } });
    await db.address.create({
      data: {
        userId: input.userId,
        name: a.name,
        phone: a.phone,
        line1: a.line1,
        line2: a.line2 || null,
        landmark: a.landmark || null,
        city: a.city,
        state: a.state,
        pincode: a.pincode,
        isDefault: count === 0,
      },
    });
    address = { name: a.name, phone: a.phone, line1: a.line1, line2: a.line2, landmark: a.landmark, city: a.city, state: a.state, pincode: a.pincode };
  } else {
    throw new OrderError("Please add a delivery address.");
  }

  const quote = await buildQuote(input.items, {
    couponCode: input.couponCode,
    pincode: address.pincode,
    shippingMethod: input.shippingMethod,
    paymentMethod: input.paymentMethod,
    orderGiftWrap: input.orderGiftWrap,
    userId: input.userId,
  });

  if (!quote.storeOpen) throw new OrderError("The store is closed for orders right now. Please check back soon.");
  if (!quote.lines.length) throw new OrderError("Your cart is empty.");
  if (!quote.zone) throw new OrderError("We don't deliver to this pincode yet.");
  if (input.shippingMethod === "EXPRESS" && !quote.expressAvailable) {
    throw new OrderError("Express delivery isn't available for this pincode.");
  }
  if (input.paymentMethod === "COD" && !quote.codAvailable) {
    throw new OrderError(`Cash on Delivery is available only up to ₹${quote.settings.codMaxOrder}.`);
  }
  if (quote.coupon && !quote.coupon.ok) throw new OrderError(quote.coupon.message);

  const isCod = input.paymentMethod === "COD";

  const order = await db.$transaction(async (tx) => {
    // Stock check + decrement (atomic conditional updates).
    for (const [variantId, qty] of quote.stockNeeds) {
      const res = await tx.productVariant.updateMany({
        where: { id: variantId, stockQty: { gte: qty } },
        data: { stockQty: { decrement: qty } },
      });
      if (res.count !== 1) {
        const v = await tx.productVariant.findUnique({ where: { id: variantId }, include: { product: true } });
        throw new OrderError(
          v ? `Sorry, ${v.product.name} (${v.label}) has only ${v.stockQty} left in stock.` : "An item is out of stock.",
        );
      }
    }

    const orderNumber = await nextOrderNumber(tx);
    const status: OrderStatus = isCod ? "CONFIRMED" : "PLACED";
    return tx.order.create({
      data: {
        orderNumber,
        userId: input.userId,
        addressSnapshot: JSON.stringify(address),
        subtotal: quote.subtotal,
        shippingFee: quote.shippingFee,
        codFee: quote.codFee,
        discount: quote.discount,
        giftWrapFee: quote.giftWrapFee,
        total: quote.total,
        couponCode: quote.coupon?.ok ? quote.coupon.code : null,
        shippingMethod: quote.shippingMethod,
        paymentMethod: input.paymentMethod,
        paymentStatus: "PENDING",
        status,
        isGift: input.isGift,
        giftMessage: input.isGift ? input.giftMessage || null : null,
        notes: input.notes || null,
        estimatedDelivery: quote.eta ? new Date(quote.eta) : null,
        items: {
          create: quote.lines.map((l) => ({
            variantId: l.kind === "variant" ? l.refId : null,
            hamperId: l.kind === "hamper" ? l.refId : null,
            productId: l.productId ?? null,
            nameSnapshot: l.name,
            variantLabel: l.label,
            image: l.image,
            qty: l.qty,
            unitPrice: l.unitPrice,
            lineTotal: l.unitPrice * l.qty,
            giftWrap: !!l.giftWrap,
          })),
        },
        history: {
          create: isCod
            ? [
                { status: "PLACED", note: "Order placed (Cash on Delivery)" },
                { status: "CONFIRMED", note: "COD order confirmed" },
              ]
            : [{ status: "PLACED", note: "Order placed, awaiting payment" }],
        },
      },
    });
  });

  // Clear the saved server cart.
  await db.cart.upsert({ where: { userId: input.userId }, create: { userId: input.userId, items: "[]" }, update: { items: "[]" } });
  return order;
}

/** Return the stock an order took. */
export async function restoreStock(tx: Tx, orderId: string) {
  const items = await tx.orderItem.findMany({
    where: { orderId },
    include: { hamper: { include: { items: true } } },
  });
  for (const it of items) {
    if (it.variantId) {
      await tx.productVariant.update({ where: { id: it.variantId }, data: { stockQty: { increment: it.qty } } });
    } else if (it.hamper) {
      for (const hi of it.hamper.items) {
        await tx.productVariant.update({ where: { id: hi.variantId }, data: { stockQty: { increment: hi.quantity * it.qty } } });
      }
    }
  }
}

/** Status transitions (admin + customer actions). Restores stock on cancel/return. */
export async function changeOrderStatus(
  orderId: string,
  status: OrderStatus,
  opts: { note?: string; courierName?: string; trackingNumber?: string; returnReason?: string } = {},
) {
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw new OrderError("Order not found");
    if (order.status === status) return order;
    if (["CANCELLED", "RETURNED"].includes(order.status)) {
      throw new OrderError("This order is already closed.");
    }
    if (
      ["PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"].includes(status) &&
      order.paymentMethod !== "COD" &&
      order.paymentStatus !== "PAID"
    ) {
      throw new OrderError("Payment for this order hasn't been received yet, so it can't be packed or shipped.");
    }
    if (status === "SHIPPED" && !(opts.trackingNumber || order.trackingNumber)) {
      throw new OrderError("Add the courier and tracking number to mark as shipped.");
    }
    if (status === "CANCELLED" || status === "RETURNED") {
      await restoreStock(tx, orderId);
    }
    const data: Prisma.OrderUpdateInput = { status };
    if (opts.courierName) data.courierName = opts.courierName;
    if (opts.trackingNumber) data.trackingNumber = opts.trackingNumber;
    if (opts.returnReason) data.returnReason = opts.returnReason;
    if (status === "DELIVERED" && order.paymentMethod === "COD") data.paymentStatus = "PAID";
    if ((status === "CANCELLED" || status === "RETURNED") && order.paymentStatus === "PAID") {
      data.paymentStatus = "REFUNDED";
    }
    const updated = await tx.order.update({ where: { id: orderId }, data });
    await tx.orderStatusHistory.create({ data: { orderId, status, note: opts.note || null } });
    return updated;
  });
}

export function canCancel(status: string) {
  return status === "PLACED" || status === "CONFIRMED";
}

export function canReturn(order: { status: string; history: { status: string; createdAt: Date }[] }) {
  if (order.status !== "DELIVERED") return false;
  const delivered = order.history.find((h) => h.status === "DELIVERED");
  if (!delivered) return false;
  return Date.now() - delivered.createdAt.getTime() <= 7 * 24 * 60 * 60 * 1000;
}

/** Next status in the happy path (for the admin "move forward" button). */
export function nextStatus(status: string): OrderStatus | null {
  const flow: OrderStatus[] = ["PLACED", "CONFIRMED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];
  const i = flow.indexOf(status as OrderStatus);
  if (status === "RETURN_REQUESTED") return "RETURNED";
  return i >= 0 && i < flow.length - 1 ? flow[i + 1] : null;
}
