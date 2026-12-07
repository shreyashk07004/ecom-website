"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, ShoppingBag } from "lucide-react";
import { QtyStepper } from "@/components/cart/qty-stepper";
import { useCart } from "@/components/providers/cart-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { Price } from "@/components/site/price";
import { Stars } from "@/components/site/stars";
import { Button } from "@/components/ui/button";
import type { ProductCardData } from "@/lib/catalog";
import { percentOff } from "@/lib/format";
import { cn } from "@/lib/utils";
import { NotifyMeButton } from "./notify-me";

export function ProductCard({ product, priority = false, className }: { product: ProductCardData; priority?: boolean; className?: string }) {
  const firstInStock = product.variants.find((v) => v.stockQty > 0) ?? product.variants[0];
  const [variantId, setVariantId] = useState(firstInStock?.id);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const { qtyOfVariant, addVariant, setQty } = useCart();
  const wishlist = useWishlist();
  const inCart = variant ? qtyOfVariant(variant.id) : 0;
  const wished = wishlist.has(product.id);
  const off = variant ? percentOff(variant.price, variant.mrp) : 0;
  const badge = product.tags.includes("bestseller") ? "Bestseller" : product.tags.includes("new") ? "New" : null;

  if (!variant) return null;

  return (
    <article data-reveal className={cn("hover-lift group relative flex flex-col rounded-lg border border-line bg-surface p-3 sm:p-4", className)}>
      <div className="relative overflow-hidden rounded-md bg-canvas-soft">
        <Link href={`/product/${product.slug}`} aria-label={product.name}>
          <Image
            src={product.image}
            alt={`${product.name} pack`}
            width={400}
            height={400}
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
          />
        </Link>
        <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
          {badge && <span className="pill-tag-soft">{badge}</span>}
          {off > 0 && <span className="caption rounded-full bg-surface px-2 py-0.5 text-ruby shadow-level-1">{off}% off</span>}
        </div>
        <button
          type="button"
          onClick={() => wishlist.toggle(product.id, product.name)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-2 right-2 rounded-full bg-surface p-2 transition hover:bg-canvas"
        >
          <Heart className={cn("size-4", wished ? "fill-ink text-ink" : "text-ink")} />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-4">
        <p className="label-caps text-muted-ink">{product.categoryName}</p>
        <Link href={`/product/${product.slug}`} className="mt-1 line-clamp-2 min-h-12 text-[15px] text-ink hover:text-action">
          {product.name}
        </Link>
        <div className="mt-1 min-h-4">{product.reviewCount > 0 && <Stars rating={product.avgRating} size={12} count={product.reviewCount} />}</div>

        {product.variants.length > 1 ? (
          <div className="mt-2 flex flex-wrap gap-1" role="radiogroup" aria-label={`Pack size for ${product.name}`}>
            {product.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={v.id === variant.id}
                onClick={() => setVariantId(v.id)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs transition",
                  v.id === variant.id ? "border-action bg-primary-subdued/40 text-primary-deep" : "border-line bg-surface hover:border-hairline-input",
                  v.stockQty === 0 && "text-muted-ink line-through decoration-1",
                )}
              >
                {v.label}
              </button>
            ))}
          </div>
        ) : (
          <p className="body-small mt-2 text-muted-ink">{variant.label}</p>
        )}

        <div className="mt-2">
          <Price price={variant.price} mrp={variant.mrp} />
        </div>
        {variant.stockQty > 0 && variant.stockQty < 5 && <p className="mt-0.5 text-xs text-sale-accent">Only {variant.stockQty} left</p>}

        <div className="mt-auto pt-4">
          {variant.stockQty === 0 ? (
            <NotifyMeButton variantId={variant.id} productName={product.name} label={variant.label} className="w-full" />
          ) : inCart > 0 ? (
            <QtyStepper value={inCart} onChange={(q) => setQty(`v:${variant.id}`, q)} max={variant.stockQty} className="w-full justify-between" label={`Quantity of ${product.name}`} />
          ) : (
            <Button type="button" className="w-full" onClick={() => addVariant(variant.id, 1, { name: `${product.name} (${variant.label})` })}>
              <ShoppingBag aria-hidden /> Add to cart
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
