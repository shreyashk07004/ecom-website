"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductCardData } from "@/lib/catalog";
import { ProductCard } from "./product-card";

/** Horizontal carousel of product cards (scroll-snap, with arrows on desktop). */
export function ProductRail({ products, label }: { products: ProductCardData[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:gap-4" role="region" aria-label={label} tabIndex={0}>
        {products.map((p) => (
          <ProductCard key={p.id} product={p} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%]" />
        ))}
      </div>
      <button type="button" onClick={() => scroll(-1)} aria-label="Scroll left" className="absolute top-1/3 -left-4 hidden rounded-full border border-border bg-white p-2.5 shadow-md hover:bg-canvas lg:block">
        <ChevronLeft className="size-5" />
      </button>
      <button type="button" onClick={() => scroll(1)} aria-label="Scroll right" className="absolute top-1/3 -right-4 hidden rounded-full border border-border bg-white p-2.5 shadow-md hover:bg-canvas lg:block">
        <ChevronRight className="size-5" />
      </button>
    </div>
  );
}
