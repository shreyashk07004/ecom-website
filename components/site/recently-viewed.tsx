"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { rupees } from "@/lib/format";

type Viewed = { slug: string; name: string; image: string; price: number };
const KEY = "kc_recently_viewed";

/** Records a product view (localStorage only, no cookies). */
export function TrackView({ product }: { product: Viewed }) {
  useEffect(() => {
    try {
      const list: Viewed[] = JSON.parse(localStorage.getItem(KEY) || "[]");
      const next = [product, ...list.filter((p) => p.slug !== product.slug)].slice(0, 12);
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }, [product]);
  return null;
}

export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const [items, setItems] = useState<Viewed[]>([]);
  useEffect(() => {
    try {
      setItems((JSON.parse(localStorage.getItem(KEY) || "[]") as Viewed[]).filter((p) => p.slug !== exclude).slice(0, 8));
    } catch {}
  }, [exclude]);
  if (!items.length) return null;
  return (
    <section aria-labelledby="recently-viewed" className="container-page py-10">
      <h2 id="recently-viewed" className="mb-4 heading-md">
        Recently viewed
      </h2>
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4">
        {items.map((p) => (
          <Link key={p.slug} href={`/product/${p.slug}`} className="w-32 shrink-0 snap-start rounded-2xl bg-white p-2 ring-1 ring-border transition hover:ring-ink sm:w-40">
            <Image src={p.image} alt={p.name} width={160} height={160} className="aspect-square w-full rounded-xl bg-canvas" />
            <p className="mt-2 line-clamp-2 text-xs font-medium">{p.name}</p>
            <p className="text-xs text-muted-ink">from {rupees(p.price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
