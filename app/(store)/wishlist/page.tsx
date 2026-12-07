"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useSession } from "@/components/providers/session-provider";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { ProductCard } from "@/components/shop/product-card";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProductCardData } from "@/lib/catalog";

export default function WishlistPage() {
  const { ids } = useWishlist();
  const { user } = useSession();
  const [products, setProducts] = useState<ProductCardData[] | null>(null);

  useEffect(() => {
    if (!ids.length) {
      setProducts([]);
      return;
    }
    fetch(`/api/products?ids=${ids.join(",")}`)
      .then((r) => r.json())
      .then(setProducts)
      .catch(() => setProducts([]));
  }, [ids]);

  const visible = products?.filter((p) => ids.includes(p.id)) ?? null;

  return (
    <div className="container-page py-8">
      <p className="label-caps text-muted-ink">Saved for later</p>
      <h1 className="mt-1 display-lg">Your wishlist</h1>
      {!user && ids.length > 0 && (
        <p className="mt-2 text-sm text-muted-ink">
          <Link href="/login?next=/wishlist" className="text-ink underline">Log in</Link> to keep your wishlist across devices.
        </p>
      )}
      <div className="mt-6">
        {visible === null ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-[3/5] rounded-lg" />)}
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center rounded-lg bg-white px-6 py-16 text-center ring-1 ring-border">
            <div className="flex size-20 items-center justify-center rounded-full bg-canvas">
              <Heart className="size-9 text-ink" aria-hidden />
            </div>
            <h2 className="mt-4 display-md">Your wishlist is empty</h2>
            <p className="mt-2 max-w-sm text-muted-ink">Tap the heart on any product to save it here for later.</p>
            <Link href="/shop" className={buttonVariants({ size: "lg", className: "mt-6" })}>Discover products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {visible.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
