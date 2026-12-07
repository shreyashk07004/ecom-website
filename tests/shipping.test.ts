import { describe, expect, it } from "vitest";
import { isValidPincode, lookupPincode, quoteShipping, zoneForPincode } from "@/lib/shipping";
import { zones } from "./fixtures";

describe("zoneForPincode", () => {
  it("matches local pincodes by the longest prefix", () => {
    expect(zoneForPincode("400001", zones)?.id).toBe("local");
  });
  it("matches the rest of Maharashtra", () => {
    expect(zoneForPincode("411030", zones)?.id).toBe("mh");
    expect(zoneForPincode("440010", zones)?.id).toBe("mh");
  });
  it("falls back to Rest of India", () => {
    expect(zoneForPincode("560103", zones)?.id).toBe("india");
    expect(zoneForPincode("110017", zones)?.id).toBe("india");
  });
  it("rejects invalid pincodes", () => {
    expect(zoneForPincode("012345", zones)).toBeNull();
    expect(zoneForPincode("41103", zones)).toBeNull();
    expect(isValidPincode("abcdef")).toBe(false);
  });
});

describe("quoteShipping", () => {
  const now = new Date("2026-01-01T10:00:00Z");
  it("charges the zone's standard fee below the free threshold", () => {
    const q = quoteShipping({ zone: zones[2], method: "STANDARD", subtotal: 500, freeShippingAbove: 999, now });
    expect(q.fee).toBe(90);
    expect(q.isFree).toBe(false);
  });
  it("makes standard shipping free at or above the threshold", () => {
    expect(quoteShipping({ zone: zones[1], method: "STANDARD", subtotal: 999, freeShippingAbove: 999, now }).fee).toBe(0);
  });
  it("makes standard shipping free with a FREE_SHIPPING coupon", () => {
    expect(quoteShipping({ zone: zones[1], method: "STANDARD", subtotal: 600, freeShippingAbove: 999, freeShippingCoupon: true, now }).fee).toBe(0);
  });
  it("always charges express where offered, even above the threshold", () => {
    const q = quoteShipping({ zone: zones[2], method: "EXPRESS", subtotal: 5000, freeShippingAbove: 999, now });
    expect(q.method).toBe("EXPRESS");
    expect(q.fee).toBe(180);
  });
  it("falls back to standard where express isn't offered", () => {
    const q = quoteShipping({ zone: zones[0], method: "EXPRESS", subtotal: 200, freeShippingAbove: 999, now });
    expect(q.method).toBe("STANDARD");
    expect(q.fee).toBe(30);
  });
  it("estimates delivery from the slowest day in the range", () => {
    const q = quoteShipping({ zone: zones[2], method: "STANDARD", subtotal: 100, freeShippingAbove: 999, now });
    expect(Math.round((q.eta.getTime() - now.getTime()) / 86400000)).toBe(7);
  });
});

describe("lookupPincode", () => {
  it("detects city and state", () => {
    expect(lookupPincode("411030")).toEqual({ city: "Pune", state: "Maharashtra" });
    expect(lookupPincode("560103")).toEqual({ city: "Bengaluru", state: "Karnataka" });
  });
});
