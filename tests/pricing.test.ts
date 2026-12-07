import { describe, expect, it } from "vitest";
import { priceCart } from "@/lib/pricing";
import type { CouponRecord } from "@/lib/coupons";
import { line, settings, zones } from "./fixtures";

const FESTIVE200: CouponRecord = { code: "FESTIVE200", type: "FLAT", value: 200, minOrder: 1499, maxDiscount: null, validTill: null, isActive: true, usageLimit: null, firstOrderOnly: false };
const now = new Date("2026-06-01T10:00:00Z");

describe("priceCart", () => {
  it("adds up subtotal and standard shipping", () => {
    const r = priceCart({ lines: [line({ unitPrice: 299, qty: 2 })], settings, zone: zones[2], shippingMethod: "STANDARD", now });
    expect(r.subtotal).toBe(598);
    expect(r.shippingFee).toBe(90);
    expect(r.total).toBe(688);
    expect(r.freeShippingRemaining).toBe(401);
  });

  it("gives free standard shipping above ₹999", () => {
    const r = priceCart({ lines: [line({ unitPrice: 1099, qty: 1 })], settings, zone: zones[1], shippingMethod: "STANDARD", now });
    expect(r.shippingFee).toBe(0);
    expect(r.shippingFree).toBe(true);
    expect(r.total).toBe(1099);
  });

  it("handles the acceptance scenario: cashews + hamper with wrap + FESTIVE200 + express out of state", () => {
    const r = priceCart({
      lines: [
        line({ refId: "cashew500", unitPrice: 679, qty: 1 }),
        line({ kind: "hamper", refId: "h1", unitPrice: 999, qty: 1, giftWrap: true }),
      ],
      settings,
      zone: zones[2],
      shippingMethod: "EXPRESS",
      paymentMethod: "UPI",
      coupon: FESTIVE200,
      couponCode: "FESTIVE200",
      now,
    });
    expect(r.subtotal).toBe(1678);
    expect(r.couponDiscount).toBe(200);
    expect(r.shippingFee).toBe(180);
    expect(r.giftWrapFee).toBe(49);
    expect(r.codFee).toBe(0);
    expect(r.total).toBe(1678 - 200 + 180 + 49);
  });

  it("reports an invalid coupon without discounting", () => {
    const r = priceCart({ lines: [line({ unitPrice: 500, qty: 1 })], settings, zone: zones[2], shippingMethod: "STANDARD", coupon: FESTIVE200, couponCode: "FESTIVE200", now });
    expect(r.coupon?.ok).toBe(false);
    expect(r.discount).toBe(0);
  });

  it("applies the combo discount only for validated combos", () => {
    const lines = [
      line({ refId: "a", unitPrice: 300, qty: 1, comboKey: "p1" }),
      line({ refId: "b", unitPrice: 100, qty: 1, comboKey: "p1" }),
      line({ refId: "c", unitPrice: 100, qty: 1, comboKey: "p1" }),
    ];
    expect(priceCart({ lines, settings, zone: null, shippingMethod: "STANDARD", now }).comboDiscount).toBe(0);
    const r = priceCart({ lines, settings, zone: null, shippingMethod: "STANDARD", validCombos: new Set(["p1"]), now });
    expect(r.comboDiscount).toBe(25);
  });

  it("marks shipping as pending when no pincode is known", () => {
    const r = priceCart({ lines: [line({ unitPrice: 200, qty: 1 })], settings, zone: null, shippingMethod: "STANDARD", now });
    expect(r.shippingPending).toBe(true);
    expect(r.total).toBe(200);
  });

  it("adds whole-order gift wrap", () => {
    const r = priceCart({ lines: [line({ unitPrice: 200, qty: 1 })], settings, zone: zones[0], shippingMethod: "STANDARD", orderGiftWrap: true, now });
    expect(r.giftWrapFee).toBe(49);
  });
});

describe("Cash on Delivery", () => {
  it("adds the ₹40 COD fee when COD is chosen", () => {
    const r = priceCart({ lines: [line({ unitPrice: 500, qty: 1 })], settings, zone: zones[1], shippingMethod: "STANDARD", paymentMethod: "COD", now });
    expect(r.codAvailable).toBe(true);
    expect(r.codFee).toBe(40);
    expect(r.total).toBe(500 + 60 + 40);
  });
  it("does not add the fee for prepaid orders", () => {
    const r = priceCart({ lines: [line({ unitPrice: 500, qty: 1 })], settings, zone: zones[1], shippingMethod: "STANDARD", paymentMethod: "UPI", now });
    expect(r.codFee).toBe(0);
  });
  it("is available exactly at the ₹3,000 limit", () => {
    const r = priceCart({ lines: [line({ unitPrice: 3000, qty: 1 })], settings, zone: zones[1], shippingMethod: "STANDARD", now });
    expect(r.codAvailable).toBe(true);
  });
  it("is unavailable above the limit and never charged", () => {
    const r = priceCart({ lines: [line({ unitPrice: 3001, qty: 1 })], settings, zone: zones[1], shippingMethod: "STANDARD", paymentMethod: "COD", now });
    expect(r.codAvailable).toBe(false);
    expect(r.codFee).toBe(0);
  });
  it("checks the limit after discounts and shipping", () => {
    const r = priceCart({
      lines: [line({ unitPrice: 3100, qty: 1 })],
      settings,
      zone: zones[1],
      shippingMethod: "STANDARD",
      coupon: FESTIVE200,
      couponCode: "FESTIVE200",
      now,
    });
    expect(r.total).toBe(2900);
    expect(r.codAvailable).toBe(true);
  });
});
