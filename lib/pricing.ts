import { applyCoupon, type CouponContext, type CouponRecord } from "./coupons";
import { expressAvailable, quoteShipping, type Zone } from "./shipping";
import type { PaymentMethod, ShippingMethod } from "./types";

export const COMBO_DISCOUNT_PERCENT = 5;

export type StoreSettings = {
  freeShippingAbove: number;
  codFee: number;
  codMaxOrder: number;
  giftWrapFee: number;
  storeOpen: boolean;
};

/** A cart line after the server has looked up live prices. */
export type PricedLine = {
  key: string;
  kind: "variant" | "hamper";
  refId: string;
  productId?: string;
  slug: string;
  name: string;
  label: string;
  image: string;
  unitPrice: number;
  mrp: number;
  qty: number;
  stockQty: number;
  inStock: boolean;
  comboKey?: string;
  giftWrap?: boolean;
  giftMessage?: string;
};

export type PricingInput = {
  lines: PricedLine[];
  settings: StoreSettings;
  zone: Zone | null;
  shippingMethod: ShippingMethod;
  paymentMethod?: PaymentMethod | null;
  coupon?: CouponRecord | null;
  couponCode?: string | null;
  couponContext?: Omit<CouponContext, "subtotal">;
  orderGiftWrap?: boolean;
  /** combo keys whose full product set is present in the cart (validated by the caller) */
  validCombos?: Set<string>;
  now?: Date;
};

export type PricingResult = {
  lines: PricedLine[];
  itemCount: number;
  mrpTotal: number;
  subtotal: number;
  comboDiscount: number;
  couponDiscount: number;
  discount: number;
  coupon: { code: string; ok: boolean; message: string; freeShipping: boolean } | null;
  shippingPending: boolean;
  shippingFee: number;
  shippingFree: boolean;
  shippingMethod: ShippingMethod;
  expressAvailable: boolean;
  eta: string | null;
  etaDays: string | null;
  giftWrapFee: number;
  codAvailable: boolean;
  codFee: number;
  total: number;
  freeShippingRemaining: number;
  freeShippingProgress: number;
  youSave: number;
};

/** Single source of truth for the bill. Runs on the server for every quote and order. */
export function priceCart(input: PricingInput): PricingResult {
  const { lines, settings, zone } = input;
  const now = input.now ?? new Date();
  const validCombos = input.validCombos ?? new Set<string>();

  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const mrpTotal = lines.reduce((s, l) => s + Math.max(l.mrp, l.unitPrice) * l.qty, 0);
  const itemCount = lines.reduce((s, l) => s + l.qty, 0);

  // Combo ("frequently bought together") discount on lines of a complete combo.
  const comboBase = lines
    .filter((l) => l.comboKey && validCombos.has(l.comboKey))
    .reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const comboDiscount = Math.round((comboBase * COMBO_DISCOUNT_PERCENT) / 100);

  // Coupon (only one per order).
  let couponDiscount = 0;
  let freeShippingCoupon = false;
  let coupon: PricingResult["coupon"] = null;
  if (input.couponCode) {
    const res = applyCoupon(input.coupon, {
      subtotal: subtotal - comboDiscount,
      isFirstOrder: input.couponContext?.isFirstOrder ?? true,
      usedCount: input.couponContext?.usedCount ?? 0,
      now,
    });
    if (res.ok) {
      couponDiscount = res.discount;
      freeShippingCoupon = res.freeShipping;
      coupon = { code: input.couponCode, ok: true, message: res.message, freeShipping: res.freeShipping };
    } else {
      coupon = { code: input.couponCode, ok: false, message: res.error, freeShipping: false };
    }
  }
  const discount = Math.min(comboDiscount + couponDiscount, subtotal);

  // Shipping.
  let shippingFee = 0;
  let shippingFree = subtotal >= settings.freeShippingAbove || freeShippingCoupon;
  let shippingMethod: ShippingMethod = input.shippingMethod;
  let eta: string | null = null;
  let etaDays: string | null = null;
  if (zone && lines.length) {
    const q = quoteShipping({
      zone,
      method: input.shippingMethod,
      subtotal,
      freeShippingAbove: settings.freeShippingAbove,
      freeShippingCoupon,
      now,
    });
    shippingFee = q.fee;
    shippingFree = q.isFree;
    shippingMethod = q.method;
    eta = q.eta.toISOString();
    etaDays = q.days;
  } else {
    shippingMethod = "STANDARD";
  }

  // Gift wrap: per wrapped hamper unit + optional whole-order wrap.
  const wrappedUnits = lines.filter((l) => l.kind === "hamper" && l.giftWrap).reduce((s, l) => s + l.qty, 0);
  const giftWrapFee = (wrappedUnits + (input.orderGiftWrap ? 1 : 0)) * settings.giftWrapFee;

  const beforeCod = subtotal - discount + shippingFee + giftWrapFee;
  const codAvailable = beforeCod <= settings.codMaxOrder && lines.length > 0;
  const codFee = input.paymentMethod === "COD" && codAvailable ? settings.codFee : 0;
  const total = Math.max(0, beforeCod + codFee);

  const freeShippingRemaining = Math.max(0, settings.freeShippingAbove - subtotal);
  const freeShippingProgress = Math.min(100, Math.round((subtotal / settings.freeShippingAbove) * 100));

  return {
    lines,
    itemCount,
    mrpTotal,
    subtotal,
    comboDiscount,
    couponDiscount,
    discount,
    coupon,
    shippingPending: !zone,
    shippingFee,
    shippingFree,
    shippingMethod,
    expressAvailable: expressAvailable(zone),
    eta,
    etaDays,
    giftWrapFee,
    codAvailable,
    codFee,
    total,
    freeShippingRemaining,
    freeShippingProgress,
    youSave: mrpTotal - subtotal + discount,
  };
}
