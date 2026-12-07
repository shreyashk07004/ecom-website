import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, hampers] = await Promise.all([
    db.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    db.category.findMany({ select: { slug: true } }),
    db.hamper.findMany({ where: { isActive: true }, select: { slug: true } }),
  ]);
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: "daily" | "weekly" | "monthly" = "weekly", lastModified = now) => ({ url: `${SITE_URL}${path}`, lastModified, changeFrequency, priority });
  return [
    page("/", 1, "daily"),
    page("/shop", 0.9, "daily"),
    page("/hampers", 0.8),
    page("/corporate", 0.6, "monthly"),
    ...categories.filter((c) => c.slug !== "gift-hampers").map((c) => page(`/category/${c.slug}`, 0.8)),
    ...products.map((p) => page(`/product/${p.slug}`, 0.7, "weekly", p.updatedAt)),
    ...hampers.map((h) => page(`/hampers/${h.slug}`, 0.7)),
    ...["/about", "/contact", "/faq", "/shipping-policy", "/refund-policy", "/privacy-policy", "/terms"].map((p) => page(p, 0.3, "monthly")),
  ];
}
