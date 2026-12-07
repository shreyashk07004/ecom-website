import type { Metadata } from "next";
import Link from "next/link";
import { Gift, PenLine, Truck } from "lucide-react";
import { HamperCard } from "@/components/shop/hamper-card";
import { GradientMesh } from "@/components/site/gradient-mesh";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Gift hampers",
  description: "Diwali boxes, healthy nut hampers, spice kits and corporate gift boxes, with gift wrap and a personal note.",
  alternates: { canonical: "/hampers" },
};

export default async function HampersPage() {
  const hampers = await db.hamper.findMany({ where: { isActive: true }, include: { _count: { select: { items: true } } }, orderBy: { price: "asc" } });
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Gift hampers" }]} />
      <div className="relative isolate mt-4 mb-10 overflow-hidden rounded-lg border border-line px-6 py-12 text-center text-ink sm:px-12">
        <GradientMesh className="-z-10" />
        <p className="pill-tag-soft">Gift hampers</p>
        <h1 className="display-hero mx-auto mt-4 max-w-2xl">Gifts that taste like home</h1>
        <p className="body-lg mx-auto mt-4 max-w-xl text-ink-secondary">Hand-packed keepsake boxes for Diwali, weddings, housewarmings and thank-yous.</p>
        <ul className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-ink-secondary">
          <li className="flex items-center gap-2"><Gift className="size-4" aria-hidden /> Gift wrap for ₹49</li>
          <li className="flex items-center gap-2"><PenLine className="size-4" aria-hidden /> Free personal message card</li>
          <li className="flex items-center gap-2"><Truck className="size-4" aria-hidden /> Ship straight to your loved ones</li>
        </ul>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {hampers.map((h) => (
          <HamperCard key={h.id} hamper={{ ...h, itemCount: h._count.items }} />
        ))}
      </div>
      <p className="mt-10 text-center text-muted-ink">
        Need 50+ hampers with your logo?{" "}
        <Link href="/corporate" className="font-medium text-ink underline">
          Talk to our corporate gifting team
        </Link>
      </p>
    </div>
  );
}
