import type { Metadata } from "next";
import { ShopView } from "@/components/shop/shop-view";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { parseShopParams } from "@/lib/shop-query";

export const metadata: Metadata = {
  title: "Shop all products",
  description: "Shop premium dry fruits, stone-ground masalas, homemade namkeen, sweets and pickles. Free shipping above ₹999.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = parseShopParams(await searchParams);
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: params.q ? `Search: ${params.q}` : "Shop" }]} />
      <h1 className="display-lg mt-3 mb-2">{params.q ? `Results for “${params.q}”` : "Shop all products"}</h1>
      <p className="mb-6 max-w-2xl text-muted-ink">Small-batch dry fruits, masalas, snacks, sweets and pickles, made without preservatives or colours.</p>
      <ShopView params={params} />
    </div>
  );
}
