"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Check, EyeOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Stars } from "@/components/site/stars";
import { Button } from "@/components/ui/button";
import { moderateReview } from "@/lib/actions/admin";
import { formatDate } from "@/lib/format";

type R = { id: string; product: string; user: string; rating: number; title: string; comment: string; isApproved: boolean; createdAt: string };

export function ReviewModeration({ reviews }: { reviews: R[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const act = (id: string, a: "approve" | "hide" | "delete") =>
    start(async () => {
      const r = await moderateReview(id, a);
      if (r.ok) {
        toast.success(a === "approve" ? "Review published" : a === "hide" ? "Review hidden" : "Review deleted");
        router.refresh();
      } else toast.error(r.error);
    });
  if (!reviews.length) return <p className="rounded-lg bg-white p-10 text-center text-muted-ink ring-1 ring-border">Nothing here.</p>;
  return (
    <ul className="space-y-3">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-lg bg-white p-5 ring-1 ring-border">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-medium">{r.product}</p>
              <p className="text-xs text-muted-ink">by {r.user} · {formatDate(r.createdAt)}</p>
            </div>
            <span className={r.isApproved ? "rounded-full bg-surface-muted px-2.5 py-0.5 text-xs text-ink" : "rounded-full bg-surface-muted px-2.5 py-0.5 text-xs text-muted-ink"}>{r.isApproved ? "Published" : "Pending"}</span>
          </div>
          <Stars rating={r.rating} className="mt-2" />
          <p className="mt-1 font-medium">{r.title}</p>
          <p className="text-sm text-muted-ink">{r.comment}</p>
          <div className="mt-3 flex gap-2">
            {!r.isApproved && <Button size="sm" disabled={pending} onClick={() => act(r.id, "approve")}><Check aria-hidden /> Approve</Button>}
            {r.isApproved && <Button size="sm" variant="outline" disabled={pending} onClick={() => act(r.id, "hide")}><EyeOff aria-hidden /> Hide</Button>}
            <Button size="sm" variant="ghost" className="text-destructive" disabled={pending} onClick={() => act(r.id, "delete")}><Trash2 aria-hidden /> Delete</Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
