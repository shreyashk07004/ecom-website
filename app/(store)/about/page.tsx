import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GradientMesh } from "@/components/site/gradient-mesh";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Our story", description: "A family business started in 1998 in Suvarnapur. Sun-dried, stone-ground spices, snacks made fresh to order, dry fruits sourced from growers.", alternates: { canonical: "/about" } };

const TIMELINE = [
  ["1998", "Aaji's kitchen", "Sushila Kulkarni starts selling her goda masala to neighbours on Market Road, sun-dried on the family terrace."],
  ["2004", "The stone chakki", "We install our first stone chakki so every masala is ground slowly and stays cool, keeping its oils and aroma."],
  ["2011", "Diwali faral", "Chakli, shankarpali and bhakarwadi join the menu, made fresh to order for Suvarnapur's festive season."],
  ["2016", "Straight from growers", "We begin buying almonds, cashews and dates directly from farmers and co-operatives, cutting out middlemen."],
  ["2020", "Across India", "Our first website ships to 22 states during the lockdown, helping families stay connected through food."],
  ["Today", "Still a family kitchen", "Three generations, 18 team members and over 10,000 happy families, with the same recipes and no preservatives."],
];

export default function AboutPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Our story" }]} />
      <section className="relative isolate mt-4 grid items-center gap-8 overflow-hidden rounded-lg border border-line p-8 text-ink sm:p-12 lg:grid-cols-2">
        <GradientMesh className="-z-10" />
        <div>
          <p className="pill-tag-soft">Since 1998</p>
          <h1 className="display-hero mt-4">A family kitchen in Suvarnapur</h1>
          <p className="body-lg mt-4 text-ink-secondary">
            Kesar &amp; Co. began with one recipe and one terrace full of drying spices. Today we still roast every masala by hand, grind it on stone in small batches, make our snacks only after you order, and source dry fruits directly from the people who grow them. No preservatives, no colours, no shortcuts.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="animate-rise relative aspect-[3/4] overflow-hidden rounded-lg shadow-level-2 ring-1 ring-line [--d:100ms]">
            <Image src="/products/goda-masala.jpg" alt="Freshly ground masala" fill sizes="(max-width: 1024px) 45vw, 260px" className="object-cover" priority />
          </div>
          <div className="animate-rise relative mt-10 aspect-[3/4] overflow-hidden rounded-lg shadow-level-2 ring-1 ring-line [--d:220ms]">
            <Image src="/products/california-almonds.jpg" alt="Whole almonds" fill sizes="(max-width: 1024px) 45vw, 260px" className="object-cover" priority />
          </div>
        </div>
      </section>

      <section className="section-gap mx-auto max-w-3xl" aria-labelledby="timeline">
        <h2 id="timeline" className="display-section mb-10 text-center">Our journey</h2>
        <ol className="relative border-l border-line pl-8">
          {TIMELINE.map(([year, title, body]) => (
            <li key={year} className="relative mb-10 last:mb-0">
              <span className="absolute top-1 -left-[42px] flex size-5 items-center justify-center rounded-full bg-action ring-4 ring-surface size-3 -left-[39px] top-1.5" aria-hidden />
              <p className="label-caps text-muted-ink">{year}</p>
              <h3 className="heading-md mt-1">{title}</h3>
              <p className="mt-1 text-muted-ink">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["Small batches", "Every masala is roasted and ground weekly, in batches of under 20 kg."],
          ["Honest ingredients", "No preservatives, colours, MSG or palm oil. Ever."],
          ["Fair to farmers", "We buy direct and pay growers on time, every time."],
        ].map(([t, b]) => (
          <div key={t} className="rounded-lg bg-white p-8 ring-1 ring-border">
            <p className="heading-md">{t}</p>
            <p className="mt-2 text-sm text-muted-ink">{b}</p>
          </div>
        ))}
      </section>
      <div className="mt-12 text-center">
        <Link href="/shop" className={buttonVariants({ size: "lg" })}>Taste the difference</Link>
      </div>
    </div>
  );
}
