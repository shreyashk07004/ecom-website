"use client";

import Link from "next/link";
import { ShieldCheck, ShoppingBag } from "lucide-react";
import { BillSummary } from "@/components/cart/bill-summary";
import { CartLines } from "@/components/cart/cart-lines";
import { CouponBox } from "@/components/cart/coupon-box";
import { FreeShippingBar } from "@/components/cart/free-shipping-bar";
import { useCart } from "@/components/providers/cart-provider";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function CartPage() {
  const { items, quote, ready } = useCart();

  return (
    <div className="container-page py-8 pb-28 md:pb-8">
      <h1 className="display-lg">Your cart</h1>
      {!ready || (items.length > 0 && !quote) ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <Skeleton className="h-80 rounded-lg" />
          <Skeleton className="h-80 rounded-lg" />
        </div>
      ) : items.length === 0 || !quote ? (
        <div className="mt-8 flex flex-col items-center rounded-lg bg-white px-6 py-16 text-center ring-1 ring-border">
          <div className="flex size-24 items-center justify-center rounded-full bg-canvas">
            <ShoppingBag className="size-10 text-ink" aria-hidden />
          </div>
          <h2 className="mt-5 display-md">Your cart is empty</h2>
          <p className="mt-2 max-w-sm text-muted-ink">Looks like you haven&apos;t added anything yet. Our bestsellers are a great place to start.</p>
          <div className="mt-6 flex gap-3">
            <Link href="/shop?tags=bestseller" className={buttonVariants({ size: "lg" })}>
              Shop bestsellers
            </Link>
            <Link href="/hampers" className={buttonVariants({ size: "lg", variant: "outline" })}>
              Gift hampers
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-4">
            <FreeShippingBar remaining={quote.freeShippingRemaining} progress={quote.freeShippingProgress} />
            {quote.problems.map((p) => (
              <p key={p} className="rounded-xl bg-surface-muted p-3 text-sm">{p}</p>
            ))}
            <div className="rounded-lg bg-white px-5 ring-1 ring-border">
              <CartLines quote={quote} />
            </div>
          </div>
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-lg bg-white p-5 ring-1 ring-border">
              <h2 className="mb-3 heading-md">Offers &amp; coupons</h2>
              <CouponBox />
            </div>
            <div className="rounded-lg bg-white p-5 ring-1 ring-border">
              <h2 className="mb-3 heading-md">Bill details</h2>
              <BillSummary quote={quote} />
              {!quote.storeOpen && <p className="mt-3 rounded-lg bg-surface-muted p-2 text-center text-sm">Ordering is paused right now. Your cart is saved.</p>}
              <Link
                href="/checkout"
                aria-disabled={!quote.storeOpen || quote.lines.some((l) => !l.inStock)}
                className={cn(buttonVariants({ size: "lg" }), "mt-4 hidden w-full md:flex", (!quote.storeOpen || quote.lines.some((l) => !l.inStock)) && "pointer-events-none opacity-50")}
              >
                Proceed to checkout
              </Link>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-ink">
                <ShieldCheck className="size-3.5" aria-hidden /> Safe &amp; secure payments · Easy returns
              </p>
            </div>
          </aside>
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 p-3 backdrop-blur md:hidden">
            <Link
              href="/checkout"
              className={cn(buttonVariants({ size: "lg" }), "w-full", (!quote.storeOpen || quote.lines.some((l) => !l.inStock)) && "pointer-events-none opacity-50")}
            >
              Checkout · {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(quote.total)}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
