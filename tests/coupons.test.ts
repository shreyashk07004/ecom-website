import { describe, expect, it } from "vitest";
import { applyCoupon, type CouponRecord } from "@/lib/coupons";

const base = { maxDiscount: null, validTill: null, isActive: true, usageLimit: null, firstOrderOnly: false, minOrder: 0 };
const WELCOME10: CouponRecord = { ...base, code: "WELCOME10", type: "PERCENT", value: 10, maxDiscount: 150, firstOrderOnly: true };
const FESTIVE200: CouponRecord = { ...base, code: "FESTIVE200", type: "FLAT", value: 200, minOrder: 1499 };
const FREESHIP: CouponRecord = { ...base, code: "FREESHIP", type: "FREE_SHIPPING", value: 0, minOrder: 499 };
const ctx = { isFirstOrder: true, usedCount: 0, now: new Date("2026-06-01") };

describe("applyCoupon", () => {
  it("applies a percentage discount", () => {
    const r = applyCoupon(WELCOME10, { ...ctx, subtotal: 800 });
    expect(r).toMatchObject({ ok: true, discount: 80 });
  });
  it("caps percentage discounts at maxDiscount", () => {
    expect(applyCoupon(WELCOME10, { ...ctx, subtotal: 5000 })).toMatchObject({ ok: true, discount: 150 });
  });
  it("enforces first-order-only", () => {
    const r = applyCoupon(WELCOME10, { ...ctx, isFirstOrder: false, subtotal: 800 });
    expect(r.ok).toBe(false);
  });
  it("enforces the minimum order with a helpful message", () => {
    const r = applyCoupon(FESTIVE200, { ...ctx, subtotal: 1000 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("₹499");
  });
  it("applies a flat discount at the minimum", () => {
    expect(applyCoupon(FESTIVE200, { ...ctx, subtotal: 1499 })).toMatchObject({ ok: true, discount: 200 });
  });
  it("returns free shipping for FREE_SHIPPING coupons", () => {
    expect(applyCoupon(FREESHIP, { ...ctx, subtotal: 600 })).toMatchObject({ ok: true, discount: 0, freeShipping: true });
  });
  it("rejects expired coupons", () => {
    const r = applyCoupon({ ...FESTIVE200, validTill: "2026-01-01" }, { ...ctx, subtotal: 2000 });
    expect(r).toMatchObject({ ok: false, error: "This coupon has expired." });
  });
  it("rejects inactive coupons and unknown codes", () => {
    expect(applyCoupon({ ...FESTIVE200, isActive: false }, { ...ctx, subtotal: 2000 }).ok).toBe(false);
    expect(applyCoupon(null, { ...ctx, subtotal: 2000 }).ok).toBe(false);
  });
  it("enforces the usage limit", () => {
    expect(applyCoupon({ ...FESTIVE200, usageLimit: 5 }, { ...ctx, usedCount: 5, subtotal: 2000 }).ok).toBe(false);
    expect(applyCoupon({ ...FESTIVE200, usageLimit: 5 }, { ...ctx, usedCount: 4, subtotal: 2000 }).ok).toBe(true);
  });
  it("never discounts more than the subtotal", () => {
    expect(applyCoupon({ ...FESTIVE200, minOrder: 0 }, { ...ctx, subtotal: 150 })).toMatchObject({ ok: true, discount: 150 });
  });
});
