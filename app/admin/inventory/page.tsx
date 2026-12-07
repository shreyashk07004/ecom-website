import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/page-header";
import { InventoryTable } from "@/components/admin/inventory-table";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Inventory" };

export default async function Inventory({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const { filter } = await searchParams;
  const variants = await db.productVariant.findMany({ include: { product: { include: { category: true } } }, orderBy: [{ product: { name: "asc" } }, { price: "asc" }] });
  const rows = variants.map((v) => ({ id: v.id, productId: v.productId, product: v.product.name, category: v.product.category.name, label: v.label, sku: v.sku, price: v.price, mrp: v.mrp, stockQty: v.stockQty }));
  const out = rows.filter((r) => r.stockQty === 0).length;
  const low = rows.filter((r) => r.stockQty > 0 && r.stockQty <= 10).length;
  return (
    <>
      <AdminPageHeader title="Inventory" description={`${rows.length} SKUs · ${low} low · ${out} out of stock. Edit prices and stock inline, then Save all.`} />
      <InventoryTable rows={rows} initialFilter={filter === "low" || filter === "out" ? filter : "all"} />
    </>
  );
}
