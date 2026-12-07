"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Stars } from "@/components/site/stars";

type R = { id: string; rating: number; title: string; comment: string; name: string; city: string; product: string; slug: string };

export function ReviewsSlider({ reviews }: { reviews: R[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * 320, behavior: "smooth" });
  return (
    <div>
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2" role="region" aria-label="Customer reviews" tabIndex={0}>
        {reviews.map((r) => (
          <figure key={r.id} data-reveal className="hover-lift flex w-[85%] shrink-0 snap-start flex-col rounded-lg bg-surface p-6 shadow-level-1 ring-1 ring-line sm:w-[340px]">
            <Quote className="size-7 text-primary-subdued" aria-hidden />
            <Stars rating={r.rating} className="mt-3" />
            <blockquote className="mt-2 flex-1">
              <p className=" text-lg">{r.title}</p>
              <p className="mt-1 text-sm text-muted-ink">{r.comment}</p>
            </blockquote>
            <figcaption className="mt-4 border-t border-border pt-3 text-sm">
              <span className="font-medium">{r.name}</span>
              <span className="text-muted-ink">, {r.city}</span>
              <Link href={`/product/${r.slug}`} className="mt-0.5 block text-xs text-ink hover:underline">
                on {r.product}
              </Link>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-4 flex justify-center gap-2">
        <button type="button" onClick={() => scroll(-1)} aria-label="Previous reviews" className="rounded-full border border-border bg-white p-2.5 hover:bg-canvas">
          <ChevronLeft className="size-4" />
        </button>
        <button type="button" onClick={() => scroll(1)} aria-label="More reviews" className="rounded-full border border-border bg-white p-2.5 hover:bg-canvas">
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
