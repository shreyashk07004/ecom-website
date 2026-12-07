"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Gift, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { rupees } from "@/lib/format";

export function HamperPurchase({ hamperId, name, price, giftWrapFee, inStock, storeOpen }: { hamperId: string; name: string; price: number; giftWrapFee: number; inStock: boolean; storeOpen: boolean }) {
  const router = useRouter();
  const { addHamper } = useCart();
  const [wrap, setWrap] = useState(false);
  const [message, setMessage] = useState("");
  const total = price + (wrap ? giftWrapFee : 0);
  const add = () => addHamper(hamperId, { giftWrap: wrap, giftMessage: message.trim() || undefined, name });

  return (
    <div className="space-y-4">
      <label htmlFor="gift-wrap" className="flex cursor-pointer items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-border has-checked:ring-2 has-checked:ring-ink">
        <input id="gift-wrap" type="checkbox" checked={wrap} onChange={(e) => setWrap(e.target.checked)} className="mt-1 size-4 accent-black" />
        <span className="flex-1">
          <span className="flex items-center gap-2 font-medium">
            <Gift className="size-4 text-ink" aria-hidden /> Add premium gift wrap (+{rupees(giftWrapFee)})
          </span>
          <span className="block text-sm text-muted-ink">Hand-wrapped in our signature maroon paper with a gold silk ribbon.</span>
        </span>
      </label>
      <div className="space-y-1.5">
        <Label htmlFor="gift-message">Gift message (optional)</Label>
        <Textarea id="gift-message" maxLength={200} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Happy Diwali! With love, the Sharmas" />
        <p className="text-right text-xs text-muted-ink">{message.length}/200 · printed on a card inside the box</p>
      </div>
      {inStock ? (
        <div className="flex flex-wrap gap-3">
          <Button size="lg" className="min-w-48 flex-1" onClick={add}>
            <ShoppingBag aria-hidden /> Add to cart · {rupees(total)}
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="flex-1 sm:flex-none"
            disabled={!storeOpen}
            onClick={() => {
              add();
              router.push("/checkout");
            }}
          >
            Buy now
          </Button>
        </div>
      ) : (
        <p className="rounded-xl bg-surface-muted p-3 text-sm font-medium">This hamper is sold out right now. Please check back soon.</p>
      )}
    </div>
  );
}
