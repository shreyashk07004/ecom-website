"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { GradientMesh } from "@/components/site/gradient-mesh";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* DESIGN.md hero: gradient mesh across the upper third, display-xxl thin headline
   in ink, one filled indigo pill, product composites floating on white cards. */
const SLIDES = [
  {
    eyebrow: "Festive season offer",
    title: "Celebrate with ₹200 off",
    body: "Use code FESTIVE200 on orders above ₹1,499.",
    cta: { href: "/shop", label: "Shop the festive edit" },
    images: ["/products/california-almonds.jpg", "/products/bhakarwadi.jpg", "/products/goda-masala.jpg"],
  },
  {
    eyebrow: "Loved across India",
    title: "Our bestsellers, made fresh to order",
    body: "The jars our customers re-order every month.",
    cta: { href: "/shop?tags=bestseller", label: "Shop bestsellers" },
    images: ["/products/kanda-lasun-masala.jpg", "/products/medjool-dates.jpg", "/products/mango-pickle.jpg"],
  },
  {
    eyebrow: "Gift hampers",
    title: "Gifts that taste like home",
    body: "Hand-packed for Diwali, weddings and teams.",
    cta: { href: "/hampers", label: "Explore hampers" },
    images: ["/products/hamper-diwali-delight-box.jpg", "/products/hamper-healthy-nuts-hamper.jpg", "/products/hamper-festive-sweets-tray.jpg"],
  },
];

export function HeroCarousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = useCallback((n: number) => setI((n + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((n) => (n + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <section aria-roledescription="carousel" aria-label="Featured offers" className="relative overflow-hidden">
      <GradientMesh />
      <div className="relative mx-auto max-w-[1200px] overflow-hidden">
        <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
          {SLIDES.map((s, idx) => (
            <div
              key={s.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${SLIDES.length}`}
              aria-hidden={idx !== i}
              className="relative flex min-h-[560px] w-full shrink-0 flex-col items-start justify-between px-4 pt-16 pb-24 text-left text-ink sm:px-6 lg:min-h-[600px] lg:pt-24"
            >
              <div className="relative z-10 flex flex-col items-start">
                <p className="pill-tag-soft">{s.eyebrow}</p>
                {idx === 0 ? <h1 className="display-xxl mt-5 max-w-2xl text-ink">{s.title}</h1> : <p className="display-xxl mt-5 max-w-2xl text-ink">{s.title}</p>}
                <p className="body-lg mt-4 max-w-md text-ink-secondary">{s.body}</p>
                <Link href={s.cta.href} tabIndex={idx === i ? 0 : -1} className={cn(buttonVariants({ size: "lg" }), "mt-8")}>
                  {s.cta.label}
                </Link>
              </div>
              <div className="relative mt-12 grid w-full max-w-3xl grid-cols-3 items-end gap-3 self-center sm:gap-6 lg:absolute lg:right-6 lg:bottom-24 lg:mt-0 lg:w-[46%]">
                {s.images.map((src, n) => (
                  <div key={src} className={cn("rounded-lg bg-surface p-3 shadow-level-2", n === 1 && "-translate-y-6")}>
                    <Image src={src} alt="" width={320} height={320} className="aspect-square w-full rounded-md object-cover" priority={idx === 0} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-3">
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous slide" className="rounded-full border border-line bg-surface p-1.5 text-ink hover:bg-canvas-soft">
            <ChevronLeft className="size-4" />
          </button>
          <div className="flex gap-1.5">
            {SLIDES.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                onClick={() => go(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                aria-current={idx === i}
                className={cn("h-2 rounded-full transition-all", idx === i ? "w-6 bg-action" : "w-2 bg-hairline-input")}
              />
            ))}
          </div>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next slide" className="rounded-full border border-line bg-surface p-1.5 text-ink hover:bg-canvas-soft">
            <ChevronRight className="size-4" />
          </button>
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} className="rounded-full border border-line bg-surface p-1.5 text-ink hover:bg-canvas-soft">
            {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}
