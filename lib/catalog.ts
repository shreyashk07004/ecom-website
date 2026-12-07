import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { parseJson } from "./format";

export type VariantData = { id: string; label: string; price: number; mrp: number; stockQty: number };

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  image: string;
  tags: string[];
  avgRating: number;
  reviewCount: number;
  categorySlug: string;
  categoryName: string;
  variants: VariantData[];
};

export const productCardInclude = {
  category: true,
  variants: { orderBy: { weightGrams: "asc" } },
} satisfies Prisma.ProductInclude;

type ProductWithCard = Prisma.ProductGetPayload<{ include: typeof productCardInclude }>;

export function toCard(p: ProductWithCard): ProductCardData {
  const images = parseJson<string[]>(p.images, []);
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    shortDescription: p.shortDescription,
    image: images[0] ?? "/products/placeholder.svg",
    tags: parseJson<string[]>(p.tags, []),
    avgRating: p.avgRating,
    reviewCount: p.reviewCount,
    categorySlug: p.category.slug,
    categoryName: p.category.name,
    variants: p.variants.map((v) => ({ id: v.id, label: v.label, price: v.price, mrp: v.mrp, stockQty: v.stockQty })),
  };
}

export async function getProductsByTag(tag: string, take = 10): Promise<ProductCardData[]> {
  const products = await db.product.findMany({
    where: { isActive: true, tags: { contains: `"${tag}"` } },
    include: productCardInclude,
    orderBy: [{ reviewCount: "desc" }],
    take,
  });
  return products.map(toCard);
}

export async function getSettings() {
  return (
    (await db.settings.findUnique({ where: { id: 1 } })) ??
    (await db.settings.create({ data: { id: 1 } }))
  );
}

/**
 * "Frequently bought together": two deterministic companions for a product,
 * each from a different category (e.g. almonds → masala + snack).
 */
export function pickCompanions<T extends { id: string; categoryId: string; tags: string; reviewCount: number }>(
  product: { id: string; categoryId: string },
  all: T[],
): T[] {
  const pool = all
    .filter((p) => p.id !== product.id && p.categoryId !== product.categoryId)
    .sort((a, b) => {
      const ab = a.tags.includes('"bestseller"') ? 1 : 0;
      const bb = b.tags.includes('"bestseller"') ? 1 : 0;
      return bb - ab || b.reviewCount - a.reviewCount || a.id.localeCompare(b.id);
    });
  const picked: T[] = [];
  const seenCats = new Set<string>();
  for (const p of pool) {
    if (seenCats.has(p.categoryId)) continue;
    picked.push(p);
    seenCats.add(p.categoryId);
    if (picked.length === 2) break;
  }
  return picked;
}

export async function getCompanions(productId: string, categoryId: string) {
  const all = await db.product.findMany({
    where: { isActive: true, variants: { some: { stockQty: { gt: 0 } } } },
    include: productCardInclude,
  });
  return pickCompanions({ id: productId, categoryId }, all).map(toCard);
}
