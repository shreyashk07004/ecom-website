import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, Leaf, PackageCheck, RotateCcw } from "lucide-react";
import { FrequentlyBought } from "@/components/product/frequently-bought";
import { ProductGallery } from "@/components/product/gallery";
import { PincodeChecker } from "@/components/product/pincode-checker";
import { ProductTabs } from "@/components/product/product-tabs";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ReviewForm } from "@/components/product/review-form";
import { ShareButtons } from "@/components/product/share-buttons";
import { ProductRail } from "@/components/shop/product-rail";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { RecentlyViewed, TrackView } from "@/components/site/recently-viewed";
import { SectionHeading } from "@/components/site/section-heading";
import { Stars } from "@/components/site/stars";
import { getSessionUser } from "@/lib/auth";
import { SITE_URL } from "@/lib/brand";
import { getCompanions, getSettings, productCardInclude, toCard } from "@/lib/catalog";
import { db } from "@/lib/db";
import { formatDate, parseJson } from "@/lib/format";
import { TAG_LABEL } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

async function getProduct(slug: string) {
  return db.product.findUnique({
    where: { slug },
    include: {
      ...productCardInclude,
      reviews: { where: { isApproved: true }, include: { user: true }, orderBy: { createdAt: "desc" } },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await db.product.findUnique({ where: { slug }, include: { variants: { orderBy: { price: "asc" }, take: 1 } } });
  if (!p || !p.isActive) return { title: "Product not found" };
  const image = parseJson<string[]>(p.images, [])[0];
  return {
    title: p.name,
    description: `${p.shortDescription} From ₹${p.variants[0]?.price}. ${p.description.slice(0, 90)}`,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: `${p.name} | Kesar & Co.`, description: p.shortDescription, images: ["/og-image.png", ...(image ? [image] : [])] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product || !product.isActive) notFound();

  const card = toCard(product);
  const images = parseJson<string[]>(product.images, []);
  const user = await getSessionUser();
  const [settings, companions, related, bought, reviewed] = await Promise.all([
    getSettings(),
    getCompanions(product.id, product.categoryId),
    db.product.findMany({ where: { categoryId: product.categoryId, isActive: true, id: { not: product.id } }, include: productCardInclude, take: 8, orderBy: { reviewCount: "desc" } }),
    user ? db.orderItem.findFirst({ where: { productId: product.id, order: { userId: user.id, status: { in: ["DELIVERED", "RETURN_REQUESTED", "RETURNED"] } } } }) : null,
    user ? db.review.findFirst({ where: { productId: product.id, userId: user.id } }) : null,
  ]);
  const reviewStatus = !user ? "guest" : reviewed ? "reviewed" : bought ? "can-review" : "not-bought";

  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, count: product.reviews.filter((r) => r.rating === n).length }));
  const maxCount = Math.max(1, ...dist.map((d) => d.count));
  const minPrice = Math.min(...card.variants.map((v) => v.price));
  const maxPrice = Math.max(...card.variants.map((v) => v.price));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: images.map((i) => `${SITE_URL}${i}`),
    sku: product.variants[0]?.sku,
    brand: { "@type": "Brand", name: "Kesar & Co." },
    category: product.category.name,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: minPrice,
      highPrice: maxPrice,
      offerCount: card.variants.length,
      availability: card.variants.some((v) => v.stockQty > 0) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/product/${product.slug}`,
    },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: { "@type": "AggregateRating", ratingValue: product.avgRating, reviewCount: product.reviewCount },
          review: product.reviews.slice(0, 5).map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.user.name },
            datePublished: r.createdAt.toISOString().slice(0, 10),
            name: r.title,
            reviewBody: r.comment,
            reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
          })),
        }
      : {}),
  };

  return (
    <div className="pb-24 md:pb-0">
      <TrackView product={{ slug: product.slug, name: product.name, image: card.image, price: minPrice }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="container-page py-6">
        <Breadcrumbs items={[{ label: product.category.name, href: `/category/${product.category.slug}` }, { label: product.name }]} />

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_1fr] [&>*]:min-w-0 lg:gap-12">
          <ProductGallery images={images} name={product.name} />

          <div className="space-y-6">
            <div>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {card.tags.map((t) => (
                  <span key={t} className={t === "bestseller" ? "rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-ink" : "rounded-full bg-white px-2.5 py-0.5 text-xs ring-1 ring-border"}>
                    {TAG_LABEL[t] ?? t}
                  </span>
                ))}
              </div>
              <h1 className="display-lg sm: display-lg">{product.name}</h1>
              <p className="mt-2 text-muted-ink">{product.shortDescription}</p>
              {product.reviewCount > 0 && (
                <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-sm hover:underline">
                  <Stars rating={product.avgRating} /> {product.avgRating.toFixed(1)} · {product.reviewCount} review{product.reviewCount === 1 ? "" : "s"}
                </a>
              )}
            </div>

            <PurchasePanel productId={product.id} name={product.name} variants={card.variants} storeOpen={settings.storeOpen} />
            <PincodeChecker />

            <ul className="grid grid-cols-2 gap-3 text-sm">
              {[
                [Leaf, "No preservatives or colours"],
                [PackageCheck, "Packed fresh in small batches"],
                [BadgeCheck, "FSSAI licensed kitchen"],
                [RotateCcw, "Easy 7-day returns if damaged"],
              ].map(([Icon, text], i) => {
                const I = Icon as typeof Leaf;
                return (
                  <li key={i} className="flex items-center gap-2 rounded-xl bg-white p-3 ring-1 ring-border">
                    <I className="size-4 shrink-0 text-ink" aria-hidden />
                    {text as string}
                  </li>
                );
              })}
            </ul>
            <ShareButtons title={product.name} path={`/product/${product.slug}`} />
          </div>
        </div>
      </div>

      <div className="container-page space-y-14 py-8">
        <ProductTabs description={product.description} ingredients={product.ingredients} shelfLife={product.shelfLife} storage={product.storageTips} />

        {companions.length === 2 && <FrequentlyBought anchorId={product.id} products={[card, ...companions]} />}

        {/* Reviews */}
        <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-28">
          <h2 id="reviews-heading" className="display-section mb-6">
            Customer reviews
          </h2>
          <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
            <div className="space-y-5">
              <div className="rounded-lg bg-white p-6 ring-1 ring-border">
                <p className="tnum text-[48px] leading-none font-light tracking-[-0.96px]">{product.reviewCount ? product.avgRating.toFixed(1) : "–"}</p>
                <Stars rating={product.avgRating} size={18} className="mt-1" />
                <p className="mt-1 text-sm text-muted-ink">Based on {product.reviewCount} verified review{product.reviewCount === 1 ? "" : "s"}</p>
                <div className="mt-5 space-y-2" role="img" aria-label="Rating breakdown">
                  {dist.map((d) => (
                    <div key={d.n} className="flex items-center gap-2 text-sm">
                      <span className="w-6 tabular-nums">{d.n}★</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-canvas">
                        <div className="h-full rounded-full bg-action" style={{ width: `${(d.count / maxCount) * 100}%` }} />
                      </div>
                      <span className="w-6 text-right text-muted-ink tabular-nums">{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <ReviewForm productId={product.id} slug={product.slug} status={reviewStatus} />
            </div>
            <div>
              {product.reviews.length === 0 ? (
                <div className="rounded-lg bg-white p-8 text-center ring-1 ring-border">
                  <p className=" text-xl">No reviews yet</p>
                  <p className="mt-1 text-sm text-muted-ink">Bought this? Be the first to share what you thought.</p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {product.reviews.map((r) => (
                    <li key={r.id} className="rounded-lg bg-white p-5 ring-1 ring-border">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Stars rating={r.rating} />
                        <span className="text-xs text-muted-ink">{formatDate(r.createdAt)}</span>
                      </div>
                      <p className="mt-2 font-medium">{r.title}</p>
                      <p className="mt-1 text-sm text-muted-ink">{r.comment}</p>
                      <p className="mt-3 flex items-center gap-1 text-xs text-muted-ink">
                        <BadgeCheck className="size-3.5 text-ink" aria-hidden /> {r.user.name} · Verified buyer
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section aria-labelledby="related">
            <SectionHeading title="You may also like" href={`/category/${product.category.slug}`} />
            <h2 id="related" className="sr-only">
              You may also like
            </h2>
            <ProductRail products={related.map(toCard)} label="You may also like" />
          </section>
        )}
      </div>
      <RecentlyViewed exclude={product.slug} />
    </div>
  );
}
