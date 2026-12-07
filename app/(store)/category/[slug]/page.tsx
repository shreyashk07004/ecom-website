import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { ShopView } from "@/components/shop/shop-view";
import { GradientMesh } from "@/components/site/gradient-mesh";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { db } from "@/lib/db";
import { parseShopParams } from "@/lib/shop-query";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await db.category.findUnique({ where: { slug } });
  if (!c) return { title: "Category not found" };
  return {
    title: c.name,
    description: c.description,
    alternates: { canonical: `/category/${c.slug}` },
    openGraph: { title: `${c.name} | Kesar & Co.`, description: c.description },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  if (slug === "gift-hampers") redirect("/hampers");
  const category = await db.category.findUnique({ where: { slug } });
  if (!category) notFound();
  const sp = parseShopParams(await searchParams, slug);
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Shop", href: "/shop" }, { label: category.name }]} />
      <div className="relative isolate mt-4 mb-8 grid overflow-hidden rounded-lg ring-1 ring-line md:grid-cols-[1.2fr_1fr]">
        <div className="absolute inset-0 -z-10 opacity-70">
          <div className="animate-mesh absolute inset-0">
            <GradientMesh />
          </div>
        </div>
        <div className="animate-rise flex flex-col justify-center p-6 sm:p-10 lg:p-12">
          <p className="pill-tag-soft self-start">Category</p>
          <h1 className="display-xl mt-4 text-ink">{category.name}</h1>
          <p className="body-lg mt-3 max-w-md text-ink-secondary">{category.description}</p>
        </div>
        <div className="relative hidden min-h-[240px] md:block">
          <Image src={category.image} alt="" fill sizes="(max-width: 1200px) 45vw, 520px" className="animate-ken-burns object-cover" priority />
        </div>
      </div>
      <ShopView params={sp} lockedCategory={slug} />
    </div>
  );
}
