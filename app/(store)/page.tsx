import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, Check, Leaf, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { Hero, type HeroProduct } from "@/components/home/hero";
import { StatsBand } from "@/components/home/stats-band";
import { ReviewsSlider } from "@/components/home/reviews-slider";
import { HamperCard } from "@/components/shop/hamper-card";
import { ProductCard } from "@/components/shop/product-card";
import { ProductRail } from "@/components/shop/product-rail";
import { FaqList, FAQS } from "@/components/site/faq-list";
import { NewsletterForm } from "@/components/site/newsletter-form";
import { RecentlyViewed } from "@/components/site/recently-viewed";
import { SectionHeading } from "@/components/site/section-heading";
import { GradientMesh } from "@/components/site/gradient-mesh";
import { buttonVariants } from "@/components/ui/button";
import { getProductsByTag, productCardInclude, toCard } from "@/lib/catalog";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const WHY = [
  { icon: Sparkles, title: "Small batches", body: "Roasted and ground every week, never warehoused for months." },
  { icon: Leaf, title: "No preservatives", body: "No colours, no MSG, no shortcuts. Just honest ingredients." },
  { icon: Truck, title: "Pan-India delivery", body: "Tracked shipping to 19,000+ pincodes, free above ₹999." },
  { icon: ShieldCheck, title: "Secure payments", body: "UPI, cards, netbanking and Cash on Delivery." },
];

const INSTA = [
  { img: "/products/goda-masala-2.jpg", caption: "Sunday masale bhaat" },
  { img: "/products/california-almonds-2.jpg", caption: "Soak overnight, glow all day" },
  { img: "/products/hamper-diwali-delight-box.jpg", caption: "Diwali boxes packing up" },
  { img: "/products/bhakarwadi-2.jpg", caption: "Chai + bhakarwadi = perfect evening" },
  { img: "/products/mango-pickle.jpg", caption: "This year's kairi batch" },
  { img: "/products/dink-laddoo-2.jpg", caption: "Winter dink laddoos are here" },
  { img: "/products/bhajani-chakli.jpg", caption: "Fresh chakli, straight from the kadhai" },
  { img: "/products/medjool-dates.jpg", caption: "Medjool season" },
  { img: "/products/peanut-chikki.jpg", caption: "Makar Sankranti chikki" },
  { img: "/products/lemon-pickle.jpg", caption: "Sweet & sour nimbu achaar" },
];

export default async function HomePage() {
  const [categories, bestsellers, newArrivals, hampers, reviews] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: { where: { isActive: true } } } } } }),
    getProductsByTag("bestseller", 10),
    db.product.findMany({ where: { isActive: true }, include: productCardInclude, orderBy: { createdAt: "desc" }, take: 4 }),
    db.hamper.findMany({ where: { isActive: true }, include: { _count: { select: { items: true } } }, take: 3, orderBy: { price: "desc" } }),
    db.review.findMany({
      where: { isApproved: true, rating: { gte: 4 } },
      include: { user: { include: { addresses: { take: 1 } } }, product: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const heroProducts: HeroProduct[] = ["california-almonds", "bhakarwadi", "besan-laddoo", "mango-pickle", "medjool-dates"]
    .map((slug) => bestsellers.find((b) => b.slug === slug) ?? null)
    .concat(bestsellers)
    .filter((p, i, arr): p is NonNullable<typeof p> => !!p && arr.findIndex((q) => q?.slug === p.slug) === i)
    .slice(0, 5)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.categoryName,
      image: p.image,
      price: p.variants[0]?.price ?? 0,
      label: p.variants[0]?.label ?? "",
      rating: p.avgRating,
      reviews: p.reviewCount,
    }));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.slice(0, 5).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      {heroProducts.length > 0 && <Hero products={heroProducts} />}
      <StatsBand />

      {/* Category tiles */}
      <section className="container-page section-gap" aria-labelledby="cat-heading">
        <SectionHeading eyebrow="Shop by category" title="From our kitchen to yours" />
        <h2 id="cat-heading" className="sr-only">Categories</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
          {categories.map((c, i) => (
            <Link
              key={c.id}
              href={c.slug === "gift-hampers" ? "/hampers" : `/category/${c.slug}`}
              data-reveal
              style={{ ["--d" as string]: `${i * 70}ms` }}
              className="hover-lift group relative block aspect-[3/4] overflow-hidden rounded-lg bg-canvas-soft ring-1 ring-line"
            >
              <Image src={c.image} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 200px" className="object-cover transition-transform duration-700 group-hover:scale-[1.08]" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/85 via-brand-dark/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-inverse">
                <p className="heading-sm leading-tight">{c.name}</p>
                <p className="caption mt-1 flex items-center gap-1 text-inverse/75">
                  {c.slug === "gift-hampers" ? "Ready to gift" : `${c._count.products} products`}
                  <ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Bestsellers */}
      <section className="container-page" aria-labelledby="bestsellers">
        <SectionHeading eyebrow="Customer favourites" title="Bestsellers" href="/shop?tags=bestseller" />
        <h2 id="bestsellers" className="sr-only">Bestsellers</h2>
        <ProductRail products={bestsellers} label="Bestsellers" />
      </section>

      {/* Story band: cream interlude, copy + photo collage */}
      <section className="container-page section-gap">
        <div className="grid items-center gap-10 overflow-hidden rounded-lg bg-canvas-cream p-6 sm:p-10 lg:grid-cols-2 lg:gap-14 lg:p-14">
          <div data-reveal className="flex max-w-xl flex-col items-start">
            <p className="label-caps text-ink-secondary">Since 1998</p>
            <h2 className="display-xl mt-4 text-ink">A family kitchen in Suvarnapur, now on your doorstep.</h2>
            <p className="body-lg mt-5 text-ink-secondary">
              Aaji&apos;s goda masala, sun-dried on our terrace and ground on a stone chakki. We still roast every spice by hand and fry snacks only after you order.
            </p>
            <ul className="mt-6 space-y-3">
              {["Stone-ground in batches of 5 kg or less", "Snacks fried the day they ship", "Dry fruits sourced direct from growers"].map((t) => (
                <li key={t} className="flex items-center gap-3 text-ink">
                  <span className="flex size-6 items-center justify-center rounded-full bg-surface text-action shadow-level-1">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/about" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-8 px-6")}>
              Read our story
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div data-reveal="zoom" className="relative row-span-2 aspect-[3/5] overflow-hidden rounded-lg shadow-level-2">
              <Image src="/products/goda-masala-2.jpg" alt="Spices in sacks at the market" fill sizes="(max-width: 1024px) 50vw, 280px" className="object-cover transition-transform duration-[1.5s] hover:scale-105" />
            </div>
            <div data-reveal="zoom" style={{ ["--d" as string]: "120ms" }} className="relative aspect-square overflow-hidden rounded-lg shadow-level-2">
              <Image src="/products/lakadong-turmeric-2.jpg" alt="Fresh turmeric roots and ground turmeric" fill sizes="(max-width: 1024px) 50vw, 280px" className="object-cover transition-transform duration-[1.5s] hover:scale-105" />
            </div>
            <div data-reveal="zoom" style={{ ["--d" as string]: "220ms" }} className="relative aspect-square overflow-hidden rounded-lg shadow-level-2">
              <Image src="/products/garam-masala.jpg" alt="Whole spices for garam masala" fill sizes="(max-width: 1024px) 50vw, 280px" className="object-cover transition-transform duration-[1.5s] hover:scale-105" />
            </div>
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-page" aria-labelledby="new-arrivals">
        <SectionHeading eyebrow="Just launched" title="New arrivals" href="/shop?sort=newest" />
        <h2 id="new-arrivals" className="sr-only">New arrivals</h2>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={toCard(p)} />
          ))}
        </div>
      </section>

      {/* Gift hampers */}
      <section className="container-page section-gap" aria-labelledby="hampers">
        <SectionHeading eyebrow="Ready to gift" title="Gift hampers for every occasion" description="Hand-packed in keepsake boxes, with optional gift wrap and a personal message." href="/hampers" />
        <h2 id="hampers" className="sr-only">Gift hampers</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hampers.map((h) => (
            <HamperCard key={h.id} hamper={{ ...h, itemCount: h._count.items }} />
          ))}
        </div>
      </section>

      {/* Why Kesar & Co. */}
      <section className="container-page">
        <div className="rounded-lg bg-canvas-soft px-6 py-16 sm:px-12">
          <p data-reveal className="label-caps text-muted-ink">The Kesar promise</p>
          <h2 data-reveal className="display-section mt-3 mb-12 max-w-xl text-ink">Why families keep coming back to Kesar &amp; Co.</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w, i) => (
              <li key={w.title} data-reveal style={{ ["--d" as string]: `${i * 90}ms` }} className="hover-lift rounded-lg border border-line bg-surface p-6 shadow-level-1">
                <span className="flex size-10 items-center justify-center rounded-full bg-primary-subdued/50 text-action">
                  <w.icon className="size-5" strokeWidth={1.5} aria-hidden />
                </span>
                <p className="heading-sm mt-4 text-ink">{w.title}</p>
                <p className="body-small mt-2 max-w-[16rem] text-muted-ink">{w.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Reviews */}
      <section className="container-page section-gap" aria-labelledby="reviews">
        <SectionHeading eyebrow="4.7 ★ average rating" title="Loved by 10,000+ families" center />
        <h2 id="reviews" className="sr-only">Customer reviews</h2>
        <ReviewsSlider
          reviews={reviews.map((r) => ({
            id: r.id,
            rating: r.rating,
            title: r.title,
            comment: r.comment,
            name: r.user.name.split(" ")[0] + " " + (r.user.name.split(" ")[1]?.[0] ?? "") + ".",
            city: r.user.addresses[0]?.city ?? "India",
            product: r.product.name,
            slug: r.product.slug,
          }))}
        />
      </section>

      {/* Corporate campaign panel */}
      <section className="container-page">
        <div data-reveal className="relative grid overflow-hidden rounded-lg bg-brand-dark text-inverse md:grid-cols-[1.2fr_1fr]">
          <div className="relative z-10 flex flex-col items-start justify-center p-8 sm:p-12 lg:p-14">
            <p className="label-caps flex items-center gap-2 text-primary-subdued">
              <Building2 className="size-4" aria-hidden /> Corporate gifting
            </p>
            <h2 className="display-xl mt-4 text-inverse">Gift your team something they&apos;ll actually finish.</h2>
            <p className="body-lg mt-4 max-w-md text-inverse/75">Custom-branded hampers from 50 to 5,000 boxes, GST invoices and pan-India delivery to every employee&apos;s home.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/corporate" className={cn(buttonVariants({ size: "lg", variant: "inverse" }), "px-6")}>
                Get a bulk quote
              </Link>
              <Link href="/hampers" className={cn(buttonVariants({ size: "lg", variant: "outline-inverse" }), "px-6")}>
                See hampers
              </Link>
            </div>
          </div>
          <div className="relative min-h-[260px] md:min-h-full">
            <Image src="/products/hamper-corporate-gift-box.jpg" alt="Assorted sweets in a gift box" fill sizes="(max-width: 768px) 100vw, 520px" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-brand-dark via-brand-dark/30 to-transparent max-md:bg-gradient-to-b" />
          </div>
        </div>
      </section>

      {/* Instagram marquee */}
      <section className="section-gap overflow-hidden" aria-labelledby="insta">
        <div className="container-page">
          <SectionHeading eyebrow="@kesarandco" title="From our Instagram" center />
        </div>
        <h2 id="insta" className="sr-only">Instagram</h2>
        <div className="marquee-pause relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background to-transparent sm:w-32" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent sm:w-32" />
          <div className="animate-marquee flex w-max gap-4 [--marquee-duration:60s]">
            {[...INSTA, ...INSTA].map((p, n) => (
              <a
                key={n}
                href="https://instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-hidden={n >= INSTA.length}
                tabIndex={n >= INSTA.length ? -1 : 0}
                className="group relative block size-56 shrink-0 overflow-hidden rounded-lg ring-1 ring-line sm:size-64"
                aria-label={`Instagram post: ${p.caption}`}
              >
                <Image src={p.img} alt={p.caption} fill sizes="256px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                <span className="absolute inset-0 flex items-end bg-gradient-to-t from-brand-dark/80 via-transparent to-transparent p-4 text-sm text-inverse opacity-0 transition-opacity duration-300 group-hover:opacity-100">{p.caption}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page" aria-labelledby="faq">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
          <div data-reveal>
            <p className="label-caps text-muted-ink">Questions?</p>
            <h2 id="faq" className="display-section mt-2">Frequently asked</h2>
            <p className="mt-2 text-muted-ink">Can&apos;t find your answer? WhatsApp us, we usually reply within the hour.</p>
            <Link href="/faq" className="link-on-light mt-4 inline-block">
              See all FAQs →
            </Link>
          </div>
          <FaqList items={FAQS.slice(0, 5)} />
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      </section>

      {/* Newsletter */}
      <section className="container-page section-gap">
        <div data-reveal className="relative isolate flex flex-col items-center overflow-hidden rounded-lg border border-line px-6 py-16 text-center sm:py-20">
          <div className="animate-mesh absolute inset-0 -z-10 opacity-60">
            <GradientMesh fade={false} />
          </div>
          <div className="absolute inset-0 -z-10 bg-surface/55" />
          <p className="label-caps text-muted-ink">Newsletter</p>
          <h2 className="display-section mt-2">Recipes, restocks &amp; festive offers</h2>
          <p className="mt-2 mb-6 max-w-md text-muted-ink">One email a fortnight. Plus 10% off your first order with code WELCOME10.</p>
          <NewsletterForm />
        </div>
      </section>

      <RecentlyViewed />
    </>
  );
}
