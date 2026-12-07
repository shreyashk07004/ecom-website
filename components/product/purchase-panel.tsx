"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, ShoppingBag, Zap } from "lucide-react";
import { QtyStepper } from "@/components/cart/qty-stepper";
import { useCart } from "@/components/providers/cart-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { NotifyMeButton } from "@/components/shop/notify-me";
import { Price } from "@/components/site/price";
import { Button } from "@/components/ui/button";
import type { VariantData } from "@/lib/catalog";
import { rupees } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PurchasePanel({ productId, name, variants, storeOpen }: { productId: string; name: string; variants: VariantData[]; storeOpen: boolean }) {
  const router = useRouter();
  const { addVariant } = useCart();
  const wishlist = useWishlist();
  const first = variants.find((v) => v.stockQty > 0) ?? variants[0];
  const [variantId, setVariantId] = useState(first.id);
  const [qty, setQty] = useState(1);
  const v = variants.find((x) => x.id === variantId) ?? first;
  const outOfStock = v.stockQty === 0;
  const wished = wishlist.has(productId);

  const add = () => addVariant(v.id, qty, { name: `${name} (${v.label})` });

  return (
    <div className="space-y-5">
      <div>
        <Price price={v.price} mrp={v.mrp} size="lg" />
        <p className="mt-1 text-xs text-muted-ink">MRP inclusive of all taxes</p>
      </div>

      <fieldset>
        <legend className="label-caps mb-2 text-muted-ink">Pack size</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup">
          {variants.map((x) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={x.id === v.id}
              onClick={() => {
                setVariantId(x.id);
                setQty(1);
              }}
              className={cn(
                "min-w-20 rounded-full border px-4 py-2 text-sm transition",
                x.id === v.id ? "border-action bg-primary-subdued/40 text-primary-deep" : "border-line bg-white hover:border-hairline-input",
                x.stockQty === 0 && "text-muted-ink",
              )}
            >
              <span className={cn(x.stockQty === 0 && "line-through")}>{x.label}</span>
              <span className={cn("block text-xs", x.id === v.id ? "tnum text-primary-deep" : "tnum text-muted-ink")}>{x.stockQty === 0 ? "Sold out" : rupees(x.price)}</span>
            </button>
          ))}
        </div>
        {!outOfStock && v.stockQty < 5 && <p className="mt-2 text-sm font-medium text-ink">Hurry, only {v.stockQty} left in stock!</p>}
      </fieldset>

      {outOfStock ? (
        <div className="space-y-2">
          <p className="text-sm font-medium text-destructive">This pack size is currently out of stock.</p>
          <NotifyMeButton variantId={v.id} productName={name} label={v.label} size="lg" className="w-full" />
        </div>
      ) : (
        <div className="hidden items-center gap-3 md:flex">
          <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, Math.min(n, v.stockQty)))} max={v.stockQty} />
          <Button size="lg" className="flex-1" onClick={add}>
            <ShoppingBag aria-hidden /> Add to cart
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="flex-1"
            disabled={!storeOpen}
            onClick={() => {
              addVariant(v.id, qty, { silent: true });
              router.push("/checkout");
            }}
          >
            <Zap aria-hidden /> Buy now
          </Button>
        </div>
      )}

      <button type="button" onClick={() => wishlist.toggle(productId, name)} aria-pressed={wished} className="inline-flex items-center gap-2 text-sm hover:text-muted-ink">
        <Heart className={cn("size-4", wished && "fill-ink text-ink")} aria-hidden />
        {wished ? "Saved to wishlist" : "Add to wishlist"}
      </button>

      {/* Sticky add-to-cart on mobile */}
      {!outOfStock && (
        <div className="no-print fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-border bg-white/95 p-3 backdrop-blur md:hidden">
          <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, Math.min(n, v.stockQty)))} max={v.stockQty} />
          <Button size="lg" className="flex-1" onClick={add}>
            Add · {rupees(v.price * qty)}
          </Button>
          <Button
            size="lg"
            variant="outline"
            disabled={!storeOpen}
            onClick={() => {
              addVariant(v.id, qty, { silent: true });
              router.push("/checkout");
            }}
          >
            Buy now
          </Button>
        </div>
      )}
    </div>
  );
}
