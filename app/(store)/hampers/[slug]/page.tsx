import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { HamperPurchase } from "@/components/product/hamper-purchase";
import { ShareButtons } from "@/components/product/share-buttons";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { Price } from "@/components/site/price";
import { SITE_URL } from "@/lib/brand";
import { getSettings } from "@/lib/catalog";
import { db } from "@/lib/db";
import { parseJson, rupees } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const h = await db.hamper.findUnique({ where: { slug } });
  if (!h) return { title: "Hamper not found" };
  return { title: h.name, description: h.description, alternates: { canonical: `/hampers/${h.slug}` } };
}

export default async function HamperPage({ params }: Props) {
  const { slug } = await params;
  const hamper = await db.hamper.findUnique({
    where: { slug },
    include: { items: { include: { variant: { include: { product: true } } } } },
  });
  if (!hamper || !hamper.isActive) notFound();
  const settings = await getSettings();
  const worth = hamper.items.reduce((s, i) => s + i.variant.price * i.quantity, 0);
  const savings = Math.max(0, worth - hamper.price);
  const inStock = hamper.items.every((i) => i.variant.stockQty >= i.quantity);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: hamper.name,
    description: hamper.description,
    image: `${SITE_URL}${hamper.image}`,
    brand: { "@type": "Brand", name: "Kesar & Co." },
    offers: { "@type": "Offer", priceCurrency: "INR", price: hamper.price, availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };

  return (
    <div className="container-page py-6 pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ label: "Gift hampers", href: "/hampers" }, { label: hamper.name }]} />
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12 [&>*]:min-w-0">
        <div className="overflow-hidden rounded-lg bg-white ring-1 ring-border">
          <Image src={hamper.image} alt={`${hamper.name} gift hamper`} width={700} height={700} priority className="aspect-square w-full" />
        </div>
        <div className="space-y-6">
          <div>
            <p className="label-caps text-muted-ink">Gift hamper</p>
            <h1 className="mt-1 display-lg">{hamper.name}</h1>
            <p className="mt-2 text-muted-ink">{hamper.description}</p>
          </div>
          <div>
            <Price price={hamper.price} mrp={hamper.mrp} size="lg" />
            {savings > 0 && (
              <p className="mt-2 inline-block rounded-full bg-surface-muted px-3 py-1 text-sm font-medium text-ink">
                Save {rupees(savings)} vs buying separately ({rupees(worth)})
              </p>
            )}
          </div>

          <section aria-labelledby="inside" className="rounded-lg bg-white p-5 ring-1 ring-border">
            <h2 id="inside" className="heading-md">What&apos;s inside</h2>
            <ul className="mt-3 divide-y divide-border">
              {hamper.items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-2.5">
                  <Image src={parseJson<string[]>(i.variant.product.images, [])[0]} alt="" width={48} height={48} className="size-12 rounded-xl bg-canvas" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/product/${i.variant.product.slug}`} className="text-sm font-medium hover:text-muted-ink">
                      {i.variant.product.name}
                    </Link>
                    <p className="text-xs text-muted-ink">
                      {i.variant.label}
                      {i.quantity > 1 && ` × ${i.quantity}`}
                    </p>
                  </div>
                  <span className="text-sm text-muted-ink line-through">{rupees(i.variant.price * i.quantity)}</span>
                  <Check className="size-4 text-ink" aria-hidden />
                </li>
              ))}
            </ul>
          </section>

          <HamperPurchase hamperId={hamper.id} name={hamper.name} price={hamper.price} giftWrapFee={settings.giftWrapFee} inStock={inStock} storeOpen={settings.storeOpen} />
          <ShareButtons title={hamper.name} path={`/hampers/${hamper.slug}`} />
        </div>
      </div>
    </div>
  );
}
