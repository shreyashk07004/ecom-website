import Link from "next/link";
import { cn } from "@/lib/utils";

/* DESIGN.md nav-bar-on-mesh: wordmark on the left in ink, thin weight with negative tracking. */
export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={cn("inline-flex items-center", className)} aria-label="Kesar & Co. home">
      <span className={cn("text-[22px] leading-none font-normal tracking-[-0.44px] whitespace-nowrap", light ? "text-inverse" : "text-ink")}>Kesar &amp; Co.</span>
    </Link>
  );
}
