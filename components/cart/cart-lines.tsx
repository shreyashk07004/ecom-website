"use client";

import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Gift, Heart, Trash2 } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import type { QuoteJSON } from "@/lib/cart-server";
import { rupees } from "@/lib/format";
import { QtyStepper } from "./qty-stepper";
import { toast } from "sonner";

export function CartLines({ quote, compact = false }: { quote: QuoteJSON; compact?: boolean }) {
  const { setQty, remove, setDrawerOpen } = useCart();
  const wishlist = useWishlist();
  return (
    <ul className="divide-y divide-border">
      {quote.lines.map((l) => {
        const href = l.kind === "hamper" ? `/hampers/${l.slug}` : `/product/${l.slug}`;
        return (
          <li key={l.key} className="flex gap-3 py-4">
            <Link href={href} onClick={() => setDrawerOpen(false)} className="shrink-0">
              <Image src={l.image || "/products/placeholder.svg"} alt={l.name} width={compact ? 72 : 96} height={compact ? 72 : 96} className="rounded-xl bg-canvas" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2">
                <div className="min-w-0">
                  <Link href={href} onClick={() => setDrawerOpen(false)} className="line-clamp-2 text-sm font-medium hover:text-muted-ink">
                    {l.name}
                  </Link>
                  <p className="text-xs text-muted-ink">{l.label}</p>
                  {l.giftWrap && (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-ink">
                      <Gift className="size-3" aria-hidden /> Gift wrapped
                    </p>
                  )}
                  {l.comboKey && <p className="mt-0.5 text-xs text-ink">Combo item</p>}
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{rupees(l.unitPrice * l.qty)}</p>
                  {l.mrp > l.unitPrice && <p className="text-xs text-muted-ink line-through">{rupees(l.mrp * l.qty)}</p>}
                </div>
              </div>
              {!l.inStock && (
                <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
                  <AlertTriangle className="size-3" aria-hidden />
                  {l.stockQty > 0 ? `Only ${l.stockQty} left. Please reduce the quantity.` : "Out of stock. Please remove it."}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                <QtyStepper size="sm" value={l.qty} onChange={(v) => setQty(l.key, v)} label={`Quantity of ${l.name}`} />
                {l.kind === "variant" && l.productId && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-xs text-muted-ink hover:text-muted-ink"
                    onClick={() => {
                      wishlist.add(l.productId!);
                      remove(l.key);
                      toast(`${l.name} moved to wishlist`);
                    }}
                  >
                    <Heart className="size-3.5" aria-hidden /> Move to wishlist
                  </button>
                )}
                <button type="button" className="inline-flex items-center gap-1 text-xs text-muted-ink hover:text-destructive" onClick={() => remove(l.key)}>
                  <Trash2 className="size-3.5" aria-hidden /> Remove
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
