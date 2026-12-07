import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MessageSquareText } from "lucide-react";
import { Stars } from "@/components/site/stars";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, parseJson } from "@/lib/format";

export const metadata: Metadata = { title: "My reviews" };

export default async function MyReviewsPage() {
  const u = await requireUser("/account/reviews");
  const reviews = await db.review.findMany({ where: { userId: u.id }, include: { product: true }, orderBy: { createdAt: "desc" } });
  if (!reviews.length)
    return (
      <div className="flex flex-col items-center rounded-lg bg-white px-6 py-14 text-center ring-1 ring-border">
        <MessageSquareText className="size-10 text-ink" aria-hidden />
        <p className="mt-3 text-xl">No reviews yet</p>
        <p className="mt-1 max-w-sm text-sm text-muted-ink">Once your order is delivered, you can review products from their product page.</p>
      </div>
    );
  return (
    <ul className="space-y-4">
      {reviews.map((r) => (
        <li key={r.id} className="flex gap-4 rounded-lg bg-white p-5 ring-1 ring-border">
          <Image src={parseJson<string[]>(r.product.images, [])[0]} alt="" width={64} height={64} className="size-16 rounded-xl bg-canvas" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link href={`/product/${r.product.slug}`} className="font-medium hover:text-muted-ink">{r.product.name}</Link>
              <span className={r.isApproved ? "rounded-full bg-surface-muted px-2.5 py-0.5 text-xs text-ink" : "rounded-full bg-surface-muted px-2.5 py-0.5 text-xs text-muted-ink"}>
                {r.isApproved ? "Published" : "Awaiting approval"}
              </span>
            </div>
            <Stars rating={r.rating} className="mt-1" />
            <p className="mt-1 text-sm font-medium">{r.title}</p>
            <p className="text-sm text-muted-ink">{r.comment}</p>
            <p className="mt-2 text-xs text-muted-ink">{formatDate(r.createdAt)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
