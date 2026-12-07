import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { parseJson } from "@/lib/format";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ products: [], categories: [] });
  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: {
        isActive: true,
        OR: [{ name: { contains: q, mode: "insensitive" } }, { shortDescription: { contains: q, mode: "insensitive" } }, { tags: { contains: q.toLowerCase() } }],
      },
      include: { variants: { orderBy: { price: "asc" }, take: 1 }, category: true },
      take: 6,
      orderBy: { reviewCount: "desc" },
    }),
    db.category.findMany({ where: { name: { contains: q, mode: "insensitive" } }, take: 3 }),
  ]);
  return NextResponse.json({
    products: products.map((p) => ({
      slug: p.slug,
      name: p.name,
      image: parseJson<string[]>(p.images, [])[0],
      price: p.variants[0]?.price ?? 0,
      category: p.category.name,
    })),
    categories: categories.map((c) => ({ slug: c.slug, name: c.name })),
  });
}
