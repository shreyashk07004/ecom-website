import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/checkout-client";
import { getSessionUser } from "@/lib/auth";
import { getSettings } from "@/lib/catalog";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await getSessionUser();
  const [addresses, settings] = await Promise.all([
    user ? db.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { id: "asc" }] }) : [],
    getSettings(),
  ]);
  return <CheckoutClient addresses={addresses} storeOpen={settings.storeOpen} />;
}
