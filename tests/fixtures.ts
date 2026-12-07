import type { PricedLine, StoreSettings } from "@/lib/pricing";
import type { Zone } from "@/lib/shipping";

export const settings: StoreSettings = { freeShippingAbove: 999, codFee: 40, codMaxOrder: 3000, giftWrapFee: 49, storeOpen: true };

export const zones: Zone[] = [
  { id: "local", name: "Local", pincodePrefixes: "400", standardFee: 30, expressFee: null, standardDays: "1-2", expressDays: null },
  { id: "mh", name: "Maharashtra", pincodePrefixes: "40,41,42,43,44", standardFee: 60, expressFee: 120, standardDays: "2-4", expressDays: "1-2" },
  { id: "india", name: "Rest of India", pincodePrefixes: "*", standardFee: 90, expressFee: 180, standardDays: "4-7", expressDays: "2-3" },
];

export function line(p: Partial<PricedLine> & { unitPrice: number; qty: number }): PricedLine {
  return {
    key: p.key ?? `v:${p.refId ?? Math.random()}`,
    kind: "variant",
    refId: "v1",
    slug: "x",
    name: "Item",
    label: "250 g",
    image: "",
    mrp: p.unitPrice,
    stockQty: 10,
    inStock: true,
    ...p,
  };
}
