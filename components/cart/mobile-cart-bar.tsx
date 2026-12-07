"use client";

import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { rupees } from "@/lib/format";

/** Sticky "View cart (₹X)" bar on mobile. Hidden on product pages (they have their own sticky bar) and checkout. */
export function MobileCartBar() {
  const { count, quote, setDrawerOpen } = useCart();
  const pathname = usePathname();
  if (count === 0 || pathname.startsWith("/product/") || pathname.startsWith("/checkout") || pathname.startsWith("/cart") || pathname.startsWith("/pay") || pathname.startsWith("/hampers/")) return null;
  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 p-3 backdrop-blur md:hidden">
      <button type="button" onClick={() => setDrawerOpen(true)} className="flex h-12 w-full items-center justify-between rounded-full bg-action px-5 text-inverse">
        <span className="flex items-center gap-2 text-sm">
          <ShoppingBag className="size-4" aria-hidden />
          {count} item{count === 1 ? "" : "s"}
        </span>
        <span className="font-semibold">View cart {quote ? `(${rupees(quote.total)})` : ""}</span>
      </button>
    </div>
  );
}
