import "server-only";
import { db } from "./db";
import { getSettings, pickCompanions } from "./catalog";
import { normalizeCode } from "./coupons";
import { parseJson } from "./format";
import { priceCart, type PricedLine, type PricingResult } from "./pricing";
import { zoneForPincode, type Zone } from "./shipping";
import type { CartItem, PaymentMethod, ShippingMethod } from "./types";

export type QuoteOptions = {
  couponCode?: string | null;
  pincode?: string | null;
  shippingMethod?: ShippingMethod;
  paymentMethod?: PaymentMethod | null;
  orderGiftWrap?: boolean;
  userId?: string | null;
};

export type Quote = PricingResult & {
  zone: { id: string; name: string } | null;
  problems: string[];
  storeOpen: boolean;
  settings: { freeShippingAbove: number; codFee: number; codMaxOrder: number; giftWrapFee: number };
  /** hamper → component variant quantities, used for stock checks */
  stockNeeds: Map<string, number>;
};

/** Look up live prices/stock for cart items and run the pricing engine. Never trusts client prices. */
export async function buildQuote(items: CartItem[], opts: QuoteOptions = {}): Promise<Quote> {
  const settings = await getSettings();
  const variantIds = items.filter((i) => i.kind === "variant").map((i) => i.variantId);
  const hamperIds = items.filter((i) => i.kind === "hamper").map((i) => i.hamperId);

  const [variants, hampers, zones] = await Promise.all([
    db.productVariant.findMany({ where: { id: { in: variantIds } }, include: { product: true } }),
    db.hamper.findMany({ where: { id: { in: hamperIds } }, include: { items: { include: { variant: true } } } }),
    db.shippingZone.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const problems: string[] = [];
  const lines: PricedLine[] = [];
  const stockNeeds = new Map<string, number>();
  const addNeed = (variantId: string, qty: number) => stockNeeds.set(variantId, (stockNeeds.get(variantId) ?? 0) + qty);

  for (const item of items) {
    if (item.kind === "variant") {
      const v = variants.find((x) => x.id === item.variantId);
      if (!v || !v.product.isActive) {
        problems.push("An item in your cart is no longer available and was skipped.");
        continue;
      }
      addNeed(v.id, item.qty);
      lines.push({
        key: `v:${v.id}`,
        kind: "variant",
        refId: v.id,
        productId: v.productId,
        slug: v.product.slug,
        name: v.product.name,
        label: v.label,
        image: parseJson<string[]>(v.product.images, [])[0] ?? "",
        unitPrice: v.price,
        mrp: v.mrp,
        qty: item.qty,
        stockQty: v.stockQty,
        inStock: v.stockQty >= item.qty,
        comboKey: item.comboKey,
      });
    } else {
      const h = hampers.find((x) => x.id === item.hamperId);
      if (!h || !h.isActive) {
        problems.push("A gift hamper in your cart is no longer available and was skipped.");
        continue;
      }
      let possible = Infinity;
      for (const hi of h.items) {
        addNeed(hi.variantId, hi.quantity * item.qty);
        possible = Math.min(possible, Math.floor(hi.variant.stockQty / hi.quantity));
      }
      lines.push({
        key: `h:${h.id}`,
        kind: "hamper",
        refId: h.id,
        slug: h.slug,
        name: h.name,
        label: "Gift hamper",
        image: h.image,
        unitPrice: h.price,
        mrp: h.mrp,
        qty: item.qty,
        stockQty: possible === Infinity ? 0 : possible,
        inStock: possible >= item.qty,
        giftWrap: !!item.giftWrap,
        giftMessage: item.giftMessage,
      });
    }
  }

  // Validate "frequently bought together" combos on the server.
  const validCombos = new Set<string>();
  const comboKeys = [...new Set(lines.map((l) => l.comboKey).filter((k): k is string => !!k))];
  if (comboKeys.length) {
    const all = await db.product.findMany({
      where: { isActive: true, variants: { some: { stockQty: { gt: 0 } } } },
      select: { id: true, categoryId: true, tags: true, reviewCount: true },
    });
    for (const key of comboKeys) {
      const anchor = all.find((p) => p.id === key);
      if (!anchor) continue;
      const needed = [anchor.id, ...pickCompanions(anchor, all).map((p) => p.id)];
      const present = new Set(lines.filter((l) => l.comboKey === key).map((l) => l.productId));
      if (needed.length === 3 && needed.every((id) => present.has(id))) validCombos.add(key);
    }
  }

  // Coupon + context.
  const code = opts.couponCode ? normalizeCode(opts.couponCode) : null;
  const coupon = code ? await db.coupon.findUnique({ where: { code } }) : null;
  let isFirstOrder = true;
  let usedCount = 0;
  if (code) {
    usedCount = await db.order.count({ where: { couponCode: code, status: { not: "CANCELLED" } } });
    if (opts.userId) {
      isFirstOrder = (await db.order.count({ where: { userId: opts.userId, status: { not: "CANCELLED" } } })) === 0;
    }
  }

  const zone: Zone | null = opts.pincode ? zoneForPincode(opts.pincode, zones) : null;

  const pricing = priceCart({
    lines,
    settings,
    zone,
    shippingMethod: opts.shippingMethod ?? "STANDARD",
    paymentMethod: opts.paymentMethod ?? null,
    coupon,
    couponCode: code,
    couponContext: { isFirstOrder, usedCount },
    orderGiftWrap: opts.orderGiftWrap,
    validCombos,
  });

  return {
    ...pricing,
    zone: zone ? { id: zone.id, name: zone.name } : null,
    problems,
    storeOpen: settings.storeOpen,
    settings: {
      freeShippingAbove: settings.freeShippingAbove,
      codFee: settings.codFee,
      codMaxOrder: settings.codMaxOrder,
      giftWrapFee: settings.giftWrapFee,
    },
    stockNeeds,
  };
}

/** JSON-safe version for API responses. */
export function serializeQuote(q: Quote) {
  const { stockNeeds: _stockNeeds, ...rest } = q;
  void _stockNeeds;
  return rest;
}
export type QuoteJSON = ReturnType<typeof serializeQuote>;
