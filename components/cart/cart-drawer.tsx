"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { BillSummary } from "./bill-summary";
import { CartLines } from "./cart-lines";
import { CouponBox } from "./coupon-box";
import { FreeShippingBar } from "./free-shipping-bar";

export function CartDrawer() {
  const { drawerOpen, setDrawerOpen, items, quote, count } = useCart();
  return (
    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent side="right" className="w-full gap-0 bg-surface p-0 sm:max-w-md">
        <SheetHeader className="border-b border-line px-6 py-5">
          <SheetTitle className="label-caps font-label text-ink">Your cart {count > 0 && <span className="text-muted-ink">({count})</span>}</SheetTitle>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="flex size-20 items-center justify-center rounded-full bg-canvas">
              <ShoppingBag className="size-9 text-ink" strokeWidth={1.5} aria-hidden />
            </div>
            <div>
              <p className="display-section">Your cart is empty</p>
              <p className="mt-1 text-sm text-muted-ink">Fill it with fresh masalas, crunchy namkeen and premium dry fruits.</p>
            </div>
            <Link href="/shop" onClick={() => setDrawerOpen(false)} className={buttonVariants()}>
              Start shopping
            </Link>
          </div>
        ) : !quote ? (
          <div className="space-y-4 p-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="size-18 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-8 w-28 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6">
              <div className="pt-4">
                <FreeShippingBar remaining={quote.freeShippingRemaining} progress={quote.freeShippingProgress} />
              </div>
              <CartLines quote={quote} compact />
              <div className="border-t border-line py-5">
                <CouponBox showOffers={false} />
              </div>
            </div>
            <div className="border-t border-line bg-surface px-6 py-5">
              <BillSummary quote={quote} />
              {!quote.storeOpen && <p className="body-small mt-3 rounded-lg bg-surface-muted p-2 text-center">Ordering is paused right now. Your cart is saved.</p>}
              <Link
                href="/checkout"
                onClick={() => setDrawerOpen(false)}
                aria-disabled={!quote.storeOpen}
                className={cn(buttonVariants({ size: "lg" }), "mt-5 h-14 w-full rounded-lg", !quote.storeOpen && "pointer-events-none opacity-50")}
              >
                Checkout
              </Link>
              <Link href="/cart" onClick={() => setDrawerOpen(false)} className="body-small mt-3 block text-center text-ink underline underline-offset-4 hover:text-muted-ink">
                View full cart
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
