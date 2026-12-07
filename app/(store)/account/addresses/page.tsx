import type { Metadata } from "next";
import { AddressManager } from "@/components/account/address-manager";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Addresses" };

export default async function AddressesPage() {
  const u = await requireUser("/account/addresses");
  const addresses = await db.address.findMany({ where: { userId: u.id }, orderBy: [{ isDefault: "desc" }, { id: "asc" }] });
  return <AddressManager addresses={addresses} />;
}
