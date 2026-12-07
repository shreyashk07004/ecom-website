import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ProductsTable } from "@/components/admin/products-table";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/lib/db";
import { parseJson } from "@/lib/format";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProducts() {
  const [products, categories] = await Promise.all([
    db.product.findMany({ include: { variants: true, category: true }, orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }] }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const rows = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    image: parseJson<string[]>(p.images, [])[0] ?? "/products/placeholder.svg",
    category: p.category.name,
    minPrice: Math.min(...p.variants.map((v) => v.price)),
    stock: p.variants.reduce((s, v) => s + v.stockQty, 0),
    variants: p.variants.length,
    isActive: p.isActive,
    rating: p.avgRating,
    reviews: p.reviewCount,
  }));
  return (
    <>
      <AdminPageHeader title="Products" description={`${products.length} products across ${categories.length} categories`}>
        <Link href="/admin/products/new" className={buttonVariants({})}><Plus aria-hidden /> Add product</Link>
      </AdminPageHeader>
      <ProductsTable rows={rows} categories={categories.map((c) => c.name)} />
    </>
  );
}
