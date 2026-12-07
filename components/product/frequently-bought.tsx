"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import type { ProductCardData } from "@/lib/catalog";
import { rupees } from "@/lib/format";
import { COMBO_DISCOUNT_PERCENT } from "@/lib/pricing";
import { toast } from "sonner";

export function FrequentlyBought({ anchorId, products }: { anchorId: string; products: ProductCardData[] }) {
  const { addVariant, setDrawerOpen } = useCart();
  const picks = products.map((p) => ({ p, v: p.variants.find((v) => v.stockQty > 0) ?? p.variants[0] }));
  const total = picks.reduce((s, x) => s + x.v.price, 0);
  const save = Math.round((total * COMBO_DISCOUNT_PERCENT) / 100);

  return (
    <section aria-labelledby="fbt" className="rounded-lg bg-white p-5 ring-1 ring-border sm:p-8">
      <p className="label-caps text-muted-ink">Combo deal · {COMBO_DISCOUNT_PERCENT}% off</p>
      <h2 id="fbt" className="display-section mt-1">
        Frequently bought together
      </h2>
      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="flex flex-1 items-center justify-center gap-2 sm:gap-4">
          {picks.map(({ p, v }, i) => (
            <div key={p.id} className="flex items-center gap-2 sm:gap-4">
              {i > 0 && <Plus className="size-5 shrink-0 text-muted-ink" aria-hidden />}
              <Link href={`/product/${p.slug}`} className="w-24 text-center sm:w-36">
                <Image src={p.image} alt={p.name} width={160} height={160} className="aspect-square w-full rounded-2xl bg-canvas" />
                <p className="mt-2 line-clamp-2 text-xs font-medium sm:text-sm">{p.name}</p>
                <p className="text-xs text-muted-ink">
                  {v.label} · {rupees(v.price)}
                </p>
              </Link>
            </div>
          ))}
        </div>
        <div className="rounded-2xl bg-canvas p-5 text-center lg:w-64">
          <p className="text-sm text-muted-ink">Price for all three</p>
          <p className="mt-1">
            <span className="text-2xl font-semibold">{rupees(total - save)}</span> <span className="text-sm text-muted-ink line-through">{rupees(total)}</span>
          </p>
          <p className="text-xs font-medium text-ink">You save {rupees(save)}</p>
          <Button
            className="mt-4 w-full"
            onClick={() => {
              for (const { v } of picks) addVariant(v.id, 1, { comboKey: anchorId, silent: true });
              toast.success("Combo added to cart: 5% off applied", { action: { label: "View cart", onClick: () => setDrawerOpen(true) } });
            }}
          >
            Add all 3 to cart
          </Button>
        </div>
      </div>
    </section>
  );
}
