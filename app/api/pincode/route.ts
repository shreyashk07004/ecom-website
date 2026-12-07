import { NextResponse } from "next/server";
import { getSettings } from "@/lib/catalog";
import { db } from "@/lib/db";
import { addDays } from "@/lib/format";
import { expressAvailable, isValidPincode, lookupPincode, maxDays, zoneForPincode } from "@/lib/shipping";

export async function GET(req: Request) {
  const pincode = new URL(req.url).searchParams.get("pincode")?.trim() ?? "";
  if (!isValidPincode(pincode)) return NextResponse.json({ ok: false, error: "Enter a valid 6-digit pincode" }, { status: 400 });
  const place = lookupPincode(pincode);
  const zones = await db.shippingZone.findMany();
  const zone = place ? zoneForPincode(pincode, zones) : null;
  if (!zone || !place) return NextResponse.json({ ok: false, error: "Sorry, we don't deliver to this pincode yet." });
  const settings = await getSettings();
  const now = new Date();
  return NextResponse.json({
    ok: true,
    pincode,
    city: place.city,
    state: place.state,
    zone: zone.name,
    standard: { fee: zone.standardFee, days: zone.standardDays, eta: addDays(now, maxDays(zone.standardDays)).toISOString() },
    express: expressAvailable(zone)
      ? { fee: zone.expressFee, days: zone.expressDays, eta: addDays(now, maxDays(zone.expressDays)).toISOString() }
      : null,
    freeShippingAbove: settings.freeShippingAbove,
    cod: true,
    codMaxOrder: settings.codMaxOrder,
  });
}
