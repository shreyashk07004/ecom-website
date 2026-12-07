"use client";

import Link from "next/link";
import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function ReviewForm({ productId, slug, status }: { productId: string; slug: string; status: "guest" | "not-bought" | "reviewed" | "can-review" }) {
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (status === "guest")
    return (
      <p className="rounded-2xl bg-canvas p-4 text-sm">
        <Link href={`/login?next=/product/${slug}%23reviews`} className="font-medium text-ink underline">
          Log in
        </Link>{" "}
        to review this product. Only verified buyers can write reviews.
      </p>
    );
  if (status === "not-bought") return <p className="rounded-2xl bg-canvas p-4 text-sm text-muted-ink">Only customers who have received this product can review it.</p>;
  if (status === "reviewed" || done)
    return <p className="rounded-2xl bg-surface-muted p-4 text-sm text-ink">Thanks for your review! It will appear here once our team approves it.</p>;

  return (
    <form
      className="space-y-4 rounded-2xl bg-canvas p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const res = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, rating, title, comment }) });
        const data = await res.json();
        setBusy(false);
        if (res.ok) {
          setDone(true);
          toast.success("Review submitted for approval");
        } else toast.error(data.error);
      }}
    >
      <p className=" text-lg">Write a review</p>
      <fieldset>
        <legend className="mb-1 text-sm font-medium">Your rating</legend>
        <div className="flex" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={rating === n} onMouseEnter={() => setHover(n)} onClick={() => setRating(n)} className="p-0.5">
              <Star className={cn("size-7", n <= (hover || rating) ? "fill-ink text-ink" : "text-line")} />
            </button>
          ))}
        </div>
      </fieldset>
      <div className="space-y-1.5">
        <Label htmlFor="review-title">Title</Label>
        <Input id="review-title" required minLength={3} maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sum it up in a few words" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="review-comment">Your review</Label>
        <Textarea id="review-comment" required minLength={10} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How did it taste? How was the packaging?" />
      </div>
      <Button type="submit" disabled={busy}>
        {busy ? "Submitting…" : "Submit review"}
      </Button>
    </form>
  );
}
