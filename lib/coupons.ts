import { rupees } from "./format";
import type { CouponType } from "./types";

export type CouponRecord = {
  code: string;
  description?: string;
  type: CouponType | string;
  value: number;
  minOrder: number;
  maxDiscount: number | null;
  validTill: Date | string | null;
  isActive: boolean;
  usageLimit: number | null;
  firstOrderOnly: boolean;
};

export type CouponContext = {
  subtotal: number;
  /** true when the customer has no previous (non-cancelled) orders, or is a guest */
  isFirstOrder: boolean;
  /** how many orders have already used this coupon */
  usedCount: number;
  now?: Date;
};

export type CouponResult =
  | { ok: true; discount: number; freeShipping: boolean; message: string }
  | { ok: false; error: string };

export function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}

/** Validate a coupon and compute its item discount. Pure, used on client preview and server. */
export function applyCoupon(coupon: CouponRecord | null | undefined, ctx: CouponContext): CouponResult {
  if (!coupon) return { ok: false, error: "This coupon code doesn't exist." };
  const now = ctx.now ?? new Date();
  if (!coupon.isActive) return { ok: false, error: "This coupon is no longer active." };
  if (coupon.validTill && new Date(coupon.validTill).getTime() < now.getTime()) {
    return { ok: false, error: "This coupon has expired." };
  }
  if (coupon.usageLimit != null && ctx.usedCount >= coupon.usageLimit) {
    return { ok: false, error: "This coupon has reached its usage limit." };
  }
  if (coupon.firstOrderOnly && !ctx.isFirstOrder) {
    return { ok: false, error: "This coupon is only valid on your first order." };
  }
  if (ctx.subtotal < coupon.minOrder) {
    return {
      ok: false,
      error: `Add ${rupees(coupon.minOrder - ctx.subtotal)} more to use ${coupon.code} (min. order ${rupees(coupon.minOrder)}).`,
    };
  }

  switch (coupon.type) {
    case "PERCENT": {
      let d = Math.round((ctx.subtotal * coupon.value) / 100);
      if (coupon.maxDiscount != null) d = Math.min(d, coupon.maxDiscount);
      d = Math.min(d, ctx.subtotal);
      return { ok: true, discount: d, freeShipping: false, message: `${coupon.code} applied: you save ${rupees(d)}` };
    }
    case "FLAT": {
      const d = Math.min(coupon.value, ctx.subtotal);
      return { ok: true, discount: d, freeShipping: false, message: `${coupon.code} applied: you save ${rupees(d)}` };
    }
    case "FREE_SHIPPING":
      return { ok: true, discount: 0, freeShipping: true, message: `${coupon.code} applied: free standard shipping` };
    default:
      return { ok: false, error: "This coupon can't be applied." };
  }
}
