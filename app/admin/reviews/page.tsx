import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ReviewModeration } from "@/components/admin/review-moderation";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Reviews" };

export default async function Reviews({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "pending" } = await searchParams;
  const [reviews, pendingCount] = await Promise.all([
    db.review.findMany({ where: tab === "all" ? {} : { isApproved: tab === "published" }, include: { product: true, user: true }, orderBy: { createdAt: "desc" }, take: 100 }),
    db.review.count({ where: { isApproved: false } }),
  ]);
  return (
    <>
      <AdminPageHeader title="Reviews" description="New reviews stay hidden until you approve them. Ratings update instantly." />
      <nav className="mb-4 flex gap-2" aria-label="Review filter">
        {[["pending", `Pending (${pendingCount})`], ["published", "Published"], ["all", "All"]].map(([k, l]) => (
          <Link key={k} href={`/admin/reviews?tab=${k}`} className={cn("rounded-full px-3.5 py-1.5 text-sm ring-1 ring-border", tab === k ? "bg-ink text-white ring-ink" : "bg-white")}>{l}</Link>
        ))}
      </nav>
      <ReviewModeration reviews={reviews.map((r) => ({ id: r.id, product: r.product.name, user: r.user.name, rating: r.rating, title: r.title, comment: r.comment, isApproved: r.isApproved, createdAt: r.createdAt.toISOString() }))} />
    </>
  );
}
