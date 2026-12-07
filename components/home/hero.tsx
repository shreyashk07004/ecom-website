"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Leaf, PackageCheck, Star, Truck } from "lucide-react";
import { GradientMesh } from "@/components/site/gradient-mesh";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type HeroProduct = { slug: string; name: string; category: string; image: string; price: number; label: string; rating: number; reviews: number };

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/*
 * DESIGN.md hero: gradient mesh across the upper band, display-xxl thin headline,
 * one filled indigo pill, and a composited "product UI" collage floating on white
 * cards (large rotating photo, live order card, product card, rating chip).
 */
export function Hero({ products }: { products: HeroProduct[] }) {
  const [i, setI] = useState(0);
  const current = products[i % products.length];
  const side = products[(i + 1) % products.length];

  useEffect(() => {
    if (products.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % products.length), 5000);
    return () => clearInterval(t);
  }, [products.length]);

  return (
    <section className="relative isolate overflow-hidden" aria-label="Welcome">
      <div className="absolute inset-0 -z-10">
        <div className="animate-mesh absolute inset-0">
          <GradientMesh />
        </div>
      </div>

      <div className="container-page grid items-center gap-14 pt-14 pb-20 lg:min-h-[640px] lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-20 lg:pb-28">
        {/* Copy */}
        <div className="relative z-10 max-w-xl">
          <p className="pill-tag-soft animate-rise">Festive offer · ₹200 off with FESTIVE200</p>
          <h1 className="display-xxl animate-rise mt-6 text-ink [--d:80ms]">
            Hand-roasted masalas, fresh namkeen &amp; premium dry fruits.
          </h1>
          <p className="body-lg animate-rise mt-5 max-w-md text-ink-secondary [--d:160ms]">
            Made in small batches in our family kitchen, ground on stone, fried only after you order and shipped fresh across India.
          </p>
          <div className="animate-rise mt-8 flex flex-wrap items-center gap-3 [--d:240ms]">
            <Link href="/shop?tags=bestseller" className={cn(buttonVariants({ size: "lg" }), "group px-6")}>
              Shop bestsellers
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link href="/hampers" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "px-6")}>
              Explore gift hampers
            </Link>
          </div>
          <ul className="animate-rise mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6 [--d:320ms]">
            {[
              { icon: Leaf, t: "No preservatives" },
              { icon: Truck, t: "Free shipping ₹999+" },
              { icon: PackageCheck, t: "Made to order" },
            ].map(({ icon: Icon, t }) => (
              <li key={t} className="flex flex-col gap-2 text-ink-secondary">
                <Icon className="size-5 text-action" strokeWidth={1.5} aria-hidden />
                <span className="caption">{t}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Composite */}
        <div className="relative mx-auto w-full max-w-[560px] lg:mx-0 lg:justify-self-end">
          <div className="animate-rise relative grid grid-cols-[1fr_0.62fr] gap-4 [--d:120ms]">
            {/* Main rotating photo */}
            <Link
              href={`/product/${current.slug}`}
              className="group relative row-span-2 block aspect-[4/5] overflow-hidden rounded-lg bg-surface shadow-level-2 ring-1 ring-line"
              aria-label={`${current.name}, ${inr(current.price)}`}
            >
              {products.map((p, n) => (
                <Image
                  key={p.slug}
                  src={p.image}
                  alt=""
                  fill
                  priority={n === 0}
                  sizes="(max-width: 1024px) 60vw, 340px"
                  className={cn(
                    "object-cover transition-opacity duration-1000",
                    n === i % products.length ? "animate-ken-burns opacity-100" : "opacity-0",
                  )}
                />
              ))}
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-md bg-surface/95 px-4 py-3 shadow-level-1 backdrop-blur">
                <div className="min-w-0">
                  <p className="micro-cap text-muted-ink">{current.category}</p>
                  <p className="truncate text-[15px] text-ink">{current.name}</p>
                </div>
                <p className="tnum shrink-0 text-[15px] text-ink">
                  {inr(current.price)}
                  <span className="caption ml-1 text-muted-ink">/ {current.label}</span>
                </p>
              </div>
            </Link>

            {/* Side photo */}
            <div className="relative aspect-square overflow-hidden rounded-lg bg-surface shadow-level-2 ring-1 ring-line">
              {products.map((p) => (
                <Image
                  key={p.slug}
                  src={p.image}
                  alt=""
                  fill
                  sizes="200px"
                  className={cn("object-cover transition-opacity duration-1000", p.slug === side.slug ? "opacity-100" : "opacity-0")}
                />
              ))}
            </div>

            {/* Rating card */}
            <div className="flex flex-col justify-between rounded-lg bg-surface p-4 shadow-level-2 ring-1 ring-line">
              <div className="flex items-center gap-0.5 text-action" aria-hidden>
                {Array.from({ length: 5 }).map((_, n) => (
                  <Star key={n} className="size-3.5 fill-current" />
                ))}
              </div>
              <div>
                <p className="tnum text-[28px] leading-none font-light tracking-[-0.6px] text-ink">4.7</p>
                <p className="caption mt-1 text-muted-ink">Average rating from 10,000+ families</p>
              </div>
            </div>
          </div>

          {/* Floating order card */}
          <div className="animate-float absolute -top-6 -left-4 hidden w-60 sm:block lg:-left-14">
            <div className="animate-rise rounded-lg bg-surface p-4 shadow-level-2 ring-1 ring-line [--d:400ms]">
              <div className="flex items-center justify-between">
                <p className="micro-cap text-muted-ink">Order KC-10428</p>
                <span className="flex items-center gap-1.5 text-[11px] text-action">
                  <span className="animate-pulse-dot size-1.5 rounded-full bg-action" />
                  Live
                </span>
              </div>
              <p className="mt-2 text-[15px] text-ink">Out for delivery</p>
              <p className="caption text-muted-ink">Pune → Mumbai · arriving today</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-canvas-soft">
                <div className="animate-progress h-full w-[82%] rounded-full bg-action" />
              </div>
            </div>
          </div>

          {/* Floating cart card */}
          <div className="animate-float-slow absolute -right-3 -bottom-8 hidden w-64 sm:block lg:-right-8 [animation-delay:1.5s]">
            <div className="animate-rise flex items-center gap-3 rounded-lg bg-surface p-3 shadow-level-2 ring-1 ring-line [--d:520ms]">
              <div className="relative size-12 shrink-0 overflow-hidden rounded-md">
                <Image src={side.image} alt="" fill sizes="48px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-ink">{side.name}</p>
                <p className="caption text-muted-ink">Added to cart</p>
              </div>
              <p className="tnum text-sm text-ink">{inr(side.price)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
