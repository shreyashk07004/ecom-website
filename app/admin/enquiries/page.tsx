import type { Metadata } from "next";
import { EnquiryList } from "@/components/admin/enquiry-list";
import { AdminPageHeader } from "@/components/admin/page-header";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Enquiries" };

export default async function Enquiries() {
  const items = await db.enquiry.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <AdminPageHeader title="Enquiries" description="Contact form messages and corporate gifting requests." />
      <EnquiryList items={items.map((e) => ({ ...e, createdAt: e.createdAt.toISOString() }))} />
    </>
  );
}
