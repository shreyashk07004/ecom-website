import "server-only";
import type { Prisma } from "@prisma/client";
import { productCardInclude, toCard, type ProductCardData } from "./catalog";
import { db } from "./db";

export const PAGE_SIZE = 12;

export const SORTS = {
  popular: "Popularity",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  newest: "Newest first",
  rating: "Top rated",
} as const;
export type SortKey = keyof typeof SORTS;

export type ShopParams = {
  q?: string;
  category?: string;
  tags?: string[];
  min?: number;
  max?: number;
  inStock?: boolean;
  rating?: number;
  sort: SortKey;
  page: number;
};

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseShopParams(sp: Raw, category?: string): ShopParams {
  const num = (v?: string) => (v && !Number.isNaN(Number(v)) ? Number(v) : undefined);
  const sort = one(sp.sort) as SortKey;
  return {
    q: one(sp.q)?.trim() || undefined,
    category: category ?? (one(sp.category) || undefined),
    tags: one(sp.tags)?.split(",").filter(Boolean),
    min: num(one(sp.min)),
    max: num(one(sp.max)),
    inStock: one(sp.inStock) === "1",
    rating: num(one(sp.rating)),
    sort: sort in SORTS ? sort : "popular",
    page: Math.max(1, num(one(sp.page)) ?? 1),
  };
}

export async function queryProducts(p: ShopParams): Promise<{ products: ProductCardData[]; total: number; hasMore: boolean }> {
  const and: Prisma.ProductWhereInput[] = [{ isActive: true }];
  if (p.q) {
    and.push({
      OR: [
        { name: { contains: p.q, mode: "insensitive" } },
        { shortDescription: { contains: p.q, mode: "insensitive" } },
        { ingredients: { contains: p.q, mode: "insensitive" } },
        { category: { name: { contains: p.q, mode: "insensitive" } } },
      ],
    });
  }
  if (p.category) and.push({ category: { slug: p.category } });
  for (const t of p.tags ?? []) and.push({ tags: { contains: `"${t}"` } });
  if (p.min != null || p.max != null) and.push({ variants: { some: { price: { gte: p.min ?? 0, lte: p.max ?? 1_000_000 } } } });
  if (p.inStock) and.push({ variants: { some: { stockQty: { gt: 0 } } } });
  if (p.rating) and.push({ avgRating: { gte: p.rating } });

  const all = await db.product.findMany({ where: { AND: and }, include: productCardInclude });
  const minPrice = (x: (typeof all)[number]) => Math.min(...x.variants.map((v) => v.price));
  const sorted = [...all].sort((a, b) => {
    switch (p.sort) {
      case "price-asc":
        return minPrice(a) - minPrice(b);
      case "price-desc":
        return minPrice(b) - minPrice(a);
      case "newest":
        return b.createdAt.getTime() - a.createdAt.getTime();
      case "rating":
        return b.avgRating - a.avgRating || b.reviewCount - a.reviewCount;
      default: {
        const q = p.q?.toLowerCase();
        const nameHit = (x: typeof a) => (q && x.name.toLowerCase().includes(q) ? 1 : 0);
        const best = (x: typeof a) => (x.tags.includes('"bestseller"') ? 1 : 0);
        return nameHit(b) - nameHit(a) || best(b) - best(a) || b.reviewCount - a.reviewCount || a.name.localeCompare(b.name);
      }
    }
  });
  const shown = sorted.slice(0, p.page * PAGE_SIZE);
  return { products: shown.map(toCard), total: sorted.length, hasMore: shown.length < sorted.length };
}
