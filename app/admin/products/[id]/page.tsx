import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ProductEditor, type ProductForm } from "@/components/admin/product-editor";
import { db } from "@/lib/db";
import { parseJson } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id === "new") return { title: "New product" };
  const p = await db.product.findUnique({ where: { id }, select: { name: true } });
  return { title: p?.name ?? "Product" };
}

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  let initial: ProductForm;
  if (id === "new") {
    initial = { name: "", slug: "", shortDescription: "", description: "", ingredients: "", shelfLife: "6 months", storageTips: "Store in an airtight container in a cool, dry place.", categoryId: categories[0]?.id ?? "", images: ["/products/placeholder.svg"], tags: [], isFeatured: false, isActive: true, variants: [{ label: "250g", sku: "", price: "", mrp: "", stockQty: 0, weightGrams: 250 }] };
  } else {
    const p = await db.product.findUnique({ where: { id }, include: { variants: { orderBy: { price: "asc" } } } });
    if (!p) notFound();
    initial = {
      name: p.name, slug: p.slug, shortDescription: p.shortDescription, description: p.description, ingredients: p.ingredients, shelfLife: p.shelfLife, storageTips: p.storageTips,
      categoryId: p.categoryId, images: parseJson<string[]>(p.images, []), tags: parseJson<string[]>(p.tags, []), isFeatured: p.isFeatured, isActive: p.isActive,
      variants: p.variants.map((v) => ({ id: v.id, label: v.label, sku: v.sku, price: v.price, mrp: v.mrp, stockQty: v.stockQty, weightGrams: v.weightGrams })),
    };
  }
  return (
    <>
      <Link href="/admin/products" className="text-sm text-ink hover:underline">← Products</Link>
      <AdminPageHeader title={id === "new" ? "New product" : initial.name} />
      <ProductEditor id={id === "new" ? null : id} initial={initial} categories={categories} />
    </>
  );
}
