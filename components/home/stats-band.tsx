"use client";

import { useEffect, useRef, useState } from "react";

type Stat = { value: number; decimals?: number; prefix?: string; suffix?: string; label: string; plain?: boolean };

const STATS: Stat[] = [
  { value: 10000, suffix: "+", label: "Families served across India" },
  { value: 4.7, decimals: 1, suffix: " ★", label: "Average customer rating" },
  { value: 19000, suffix: "+", label: "Pincodes we deliver to" },
  { value: 1998, label: "Cooking since", plain: true },
];

function useCountUp(target: number, run: boolean, decimals = 0, plain = false) {
  const [v, setV] = useState(plain ? target : 0);
  useEffect(() => {
    if (!run || plain) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setV(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const dur = 1600;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(Number((target * eased).toFixed(decimals)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, target, decimals, plain]);
  return v;
}

function StatItem({ s, run }: { s: Stat; run: boolean }) {
  const v = useCountUp(s.value, run, s.decimals, s.plain);
  const shown = s.plain ? String(v) : v.toLocaleString("en-IN", { minimumFractionDigits: s.decimals ?? 0, maximumFractionDigits: s.decimals ?? 0 });
  return (
    <div className="bg-surface px-2 py-8 text-center sm:px-6 lg:py-10">
      <p className="tnum text-[36px] leading-none font-light tracking-[-0.9px] text-ink lg:text-[44px]">
        {s.prefix}
        {shown}
        {s.suffix}
      </p>
      <p className="caption mt-3 text-muted-ink">{s.label}</p>
    </div>
  );
}

export function StatsBand() {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setRun(true), io.disconnect()), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section className="container-page relative z-10 -mt-6 lg:-mt-10" aria-label="Kesar & Co. in numbers">
      <div ref={ref} data-reveal className="grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-line shadow-level-2 ring-1 ring-line lg:grid-cols-4">
        {STATS.map((s) => (
          <StatItem key={s.label} s={s} run={run} />
        ))}
      </div>
    </section>
  );
}
