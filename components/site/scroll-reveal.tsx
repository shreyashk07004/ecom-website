"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const FROM: Record<string, string> = { fade: "none", zoom: "scale(0.96)" };
/** Shared across route changes so elements that persist are not re-animated. */
const revealed = new WeakSet<Element>();

/**
 * Reveals every element marked with `data-reveal` as it scrolls into view.
 * Server components only need the attribute (plus an optional `--d` delay).
 *
 * It never writes attributes or classes to the DOM: React may still be hydrating
 * streamed sections, and a changed attribute would cause a hydration mismatch.
 * Elements are tracked in a WeakSet and animated with the Web Animations API,
 * whose `fill: forwards` holds them visible over the hidden CSS state.
 */
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    (window as unknown as { __revealReady?: boolean }).__revealReady = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("js-reveal");

    const observed = new WeakSet<Element>();
    const reveal = (el: HTMLElement) => {
      revealed.add(el);
      const delay = parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0;
      const from = FROM[el.dataset.reveal ?? ""] ?? "translate3d(0, 24px, 0)";
      el.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: "none" }], { duration: 700, delay, easing: EASE, fill: "forwards" });
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            io.unobserve(e.target);
            reveal(e.target as HTMLElement);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    const scan = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        if (revealed.has(el) || observed.has(el)) return;
        observed.add(el);
        io.observe(el);
      });
    };
    scan();

    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
