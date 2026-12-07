import type { Metadata } from "next";
import { BadgePercent, Building2, FileText, Palette, Truck, Users } from "lucide-react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { HamperCard } from "@/components/shop/hamper-card";
import { GradientMesh } from "@/components/site/gradient-mesh";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "Corporate gifting",
  description: "Custom-branded Diwali and festive hampers for teams and clients. 50 to 5,000 boxes, GST invoices, pan-India delivery.",
  alternates: { canonical: "/corporate" },
};

const BENEFITS = [
  { icon: Palette, title: "Your brand, our box", body: "Logo sleeves, custom message cards and ribbon colours on 50+ hampers." },
  { icon: BadgePercent, title: "Volume pricing", body: "Slab discounts of up to 18% on bulk orders, with transparent quotes." },
  { icon: Truck, title: "Doorstep delivery", body: "Ship to one office or to 500 home addresses from a single spreadsheet." },
  { icon: FileText, title: "GST invoices", body: "Proper tax invoices with your GSTIN for input credit." },
  { icon: Users, title: "Dedicated manager", body: "One point of contact on WhatsApp from quote to final delivery." },
  { icon: Building2, title: "Trusted by teams", body: "Startups, CA firms, hospitals and schools gift with us every Diwali." },
];

export default async function CorporatePage() {
  const samples = await db.hamper.findMany({ where: { isActive: true, slug: { in: ["corporate-gift-box", "diwali-delight-box", "healthy-nuts-hamper"] } }, include: { _count: { select: { items: true } } } });
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Corporate gifting" }]} />
      <section className="relative isolate mt-4 grid items-center gap-8 overflow-hidden rounded-lg border border-line p-8 text-ink sm:p-12 lg:grid-cols-2">
        <GradientMesh className="-z-10" />
        <div>
          <p className="pill-tag-soft">Corporate gifting</p>
          <h1 className="display-hero mt-4">Festive gifts your team will remember</h1>
          <p className="body-lg mt-4 max-w-lg text-ink-secondary">Premium dry fruits, homemade sweets and masalas in beautiful keepsake boxes, customised with your brand and delivered anywhere in India.</p>
          <a href="#enquiry" className="button-md mt-6 inline-flex h-11 items-center rounded-full bg-action px-5 text-inverse hover:bg-primary-deep active:bg-primary-press">
            Get a quote in 24 hours
          </a>
        </div>
        <dl className="grid grid-cols-3 gap-4 text-center">
          {[
            ["350+", "companies served"],
            ["40k", "hampers delivered"],
            ["4.8★", "client rating"],
          ].map(([n, l]) => (
            <div key={l} className="rounded-lg bg-surface p-4 shadow-level-2">
              <dt className="display-md tnum text-ink">{n}</dt>
              <dd className="caption mt-1 text-muted-ink">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="section-gap" aria-labelledby="benefits">
        <h2 id="benefits" className="display-section mb-8 text-center">Why companies choose us</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <li key={b.title} className="rounded-lg bg-white p-8 ring-1 ring-border">
              <b.icon className="size-5 text-action" aria-hidden />
              <p className="heading-sm mt-3">{b.title}</p>
              <p className="mt-1 text-sm text-muted-ink">{b.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="samples">
        <h2 id="samples" className="display-section mb-6">Sample hampers</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {samples.map((h) => (
            <HamperCard key={h.id} hamper={{ ...h, itemCount: h._count.items }} />
          ))}
        </div>
      </section>

      <section id="enquiry" className="section-gap scroll-mt-24" aria-labelledby="enquiry-heading">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="label-caps text-muted-ink">Bulk enquiry</p>
            <h2 id="enquiry-heading" className="display-section mt-2">Tell us what you need</h2>
            <p className="mt-3 text-muted-ink">Share your quantity, budget per box and delivery date. We&apos;ll send curated options, a sample photo and a quote within one working day.</p>
          </div>
          <EnquiryForm type="BULK_CORPORATE" />
        </div>
      </section>
    </div>
  );
}
