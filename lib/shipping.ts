import { addDays } from "./format";
import type { ShippingMethod } from "./types";

export type Zone = {
  id: string;
  name: string;
  pincodePrefixes: string;
  standardFee: number;
  expressFee: number | null;
  standardDays: string;
  expressDays: string | null;
};

export function isValidPincode(pincode: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pincode);
}

/**
 * Pick the zone whose prefix list has the longest match for this pincode.
 * A zone with prefix "*" is the fallback (Rest of India).
 */
export function zoneForPincode<Z extends Zone>(pincode: string, zones: Z[]): Z | null {
  if (!isValidPincode(pincode)) return null;
  let best: Z | null = null;
  let bestLen = -1;
  for (const z of zones) {
    for (const raw of z.pincodePrefixes.split(",")) {
      const p = raw.trim();
      if (!p) continue;
      const len = p === "*" ? 0 : pincode.startsWith(p) ? p.length : -1;
      if (len > bestLen) {
        best = z;
        bestLen = len;
      }
    }
  }
  return best;
}

export function maxDays(range: string | null): number {
  if (!range) return 7;
  const parts = range.split("-").map((n) => parseInt(n, 10)).filter((n) => !Number.isNaN(n));
  return parts.length ? Math.max(...parts) : 7;
}

export function expressAvailable(zone: Zone | null): boolean {
  return !!zone && zone.expressFee != null;
}

export type ShippingQuote = {
  fee: number;
  isFree: boolean;
  method: ShippingMethod;
  days: string;
  eta: Date;
};

/**
 * Shipping fee for a zone + method.
 * Standard shipping is free when the subtotal reaches the threshold or a
 * FREE_SHIPPING coupon is applied. Express is always charged where offered.
 */
export function quoteShipping(opts: {
  zone: Zone;
  method: ShippingMethod;
  subtotal: number;
  freeShippingAbove: number;
  freeShippingCoupon?: boolean;
  now?: Date;
}): ShippingQuote {
  const { zone, subtotal, freeShippingAbove, freeShippingCoupon = false, now = new Date() } = opts;
  const method: ShippingMethod = opts.method === "EXPRESS" && expressAvailable(zone) ? "EXPRESS" : "STANDARD";
  if (method === "EXPRESS") {
    const days = zone.expressDays || "1-2";
    return { fee: zone.expressFee ?? 0, isFree: false, method, days, eta: addDays(now, maxDays(days)) };
  }
  const free = subtotal >= freeShippingAbove || freeShippingCoupon;
  return {
    fee: free ? 0 : zone.standardFee,
    isFree: free,
    method,
    days: zone.standardDays,
    eta: addDays(now, maxDays(zone.standardDays)),
  };
}

// ── Pincode → city / state (demo lookup, no external API) ───────────────

const CITY_BY_PREFIX3: Record<string, string> = {
  "400": "Suvarnapur",
  "401": "Thane",
  "410": "Navi Mumbai",
  "411": "Pune",
  "412": "Pune",
  "413": "Solapur",
  "414": "Ahmednagar",
  "415": "Satara",
  "416": "Kolhapur",
  "421": "Kalyan",
  "422": "Nashik",
  "431": "Aurangabad",
  "440": "Nagpur",
  "110": "New Delhi",
  "122": "Gurugram",
  "201": "Noida",
  "226": "Lucknow",
  "302": "Jaipur",
  "380": "Ahmedabad",
  "395": "Surat",
  "452": "Indore",
  "462": "Bhopal",
  "500": "Hyderabad",
  "560": "Bengaluru",
  "600": "Chennai",
  "641": "Coimbatore",
  "682": "Kochi",
  "695": "Thiruvananthapuram",
  "700": "Kolkata",
  "751": "Bhubaneswar",
  "781": "Guwahati",
  "800": "Patna",
  "160": "Chandigarh",
  "403": "Panaji",
};

const STATE_BY_PREFIX2: [string[], string][] = [
  [["11"], "Delhi"],
  [["12", "13"], "Haryana"],
  [["14", "15"], "Punjab"],
  [["16"], "Chandigarh"],
  [["17"], "Himachal Pradesh"],
  [["18", "19"], "Jammu & Kashmir"],
  [["20", "21", "22", "23", "24", "25", "26", "27", "28"], "Uttar Pradesh"],
  [["30", "31", "32", "33", "34"], "Rajasthan"],
  [["36", "37", "38", "39"], "Gujarat"],
  [["40", "41", "42", "43", "44"], "Maharashtra"],
  [["45", "46", "47", "48"], "Madhya Pradesh"],
  [["49"], "Chhattisgarh"],
  [["50"], "Telangana"],
  [["51", "52", "53"], "Andhra Pradesh"],
  [["56", "57", "58", "59"], "Karnataka"],
  [["60", "61", "62", "63", "64"], "Tamil Nadu"],
  [["67", "68", "69"], "Kerala"],
  [["70", "71", "72", "73", "74"], "West Bengal"],
  [["75", "76", "77"], "Odisha"],
  [["78"], "Assam"],
  [["79"], "Meghalaya"],
  [["80", "81", "82", "83", "84", "85"], "Bihar"],
];

export function lookupPincode(pincode: string): { city: string; state: string } | null {
  if (!isValidPincode(pincode)) return null;
  if (pincode.startsWith("403")) return { city: "Panaji", state: "Goa" };
  const p2 = pincode.slice(0, 2);
  const state = STATE_BY_PREFIX2.find(([ps]) => ps.includes(p2))?.[1];
  if (!state) return null;
  const city = CITY_BY_PREFIX3[pincode.slice(0, 3)] ?? "";
  return { city, state };
}
