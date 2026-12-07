import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings-form";
import { getSettings } from "@/lib/catalog";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Settings" };

export default async function Settings() {
  const [settings, zones] = await Promise.all([getSettings(), db.shippingZone.findMany({ orderBy: { sortOrder: "asc" } })]);
  const { id: _id, ...s } = settings;
  void _id;
  return (
    <>
      <AdminPageHeader title="Settings" description="Changes apply to the storefront immediately." />
      <SettingsForm settings={s} zones={zones} />
    </>
  );
}
