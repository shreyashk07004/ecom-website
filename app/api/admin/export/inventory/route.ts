import { jsonError } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { csvResponse, toCsv } from "@/lib/csv";
import { db } from "@/lib/db";

export async function GET() {
  const u = await getSessionUser();
  if (u?.role !== "ADMIN") return jsonError("Forbidden", 403);
  const vs = await db.productVariant.findMany({ include: { product: { include: { category: true } } }, orderBy: [{ product: { name: "asc" } }, { price: "asc" }] });
  const rows = [["SKU", "Product", "Size", "Category", "Price", "MRP", "Stock", "Weight (g)", "Active"], ...vs.map((v) => [v.sku, v.product.name, v.label, v.product.category.name, v.price, v.mrp, v.stockQty, v.weightGrams, v.product.isActive ? "yes" : "no"])];
  return csvResponse(`kesar-inventory-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(rows));
}
