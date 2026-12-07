"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Tag, XCircle } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import { rupees } from "@/lib/format";

type Offer = { code: string; description: string; minOrder: number; firstOrderOnly: boolean };

export function CouponBox({ showOffers = true }: { showOffers?: boolean }) {
  const { couponCode, setCouponCode, quote, quoteLoading } = useCart();
  const [input, setInput] = useState("");
  const [offers, setOffers] = useState<Offer[]>([]);

  useEffect(() => {
    if (!showOffers) return;
    fetch("/api/coupons")
      .then((r) => r.json())
      .then(setOffers)
      .catch(() => {});
  }, [showOffers]);

  const status = quote?.coupon;
  const applied = couponCode && status?.ok;

  return (
    <div className="space-y-3">
      {applied ? (
        <div className="flex items-start gap-2 rounded-xl border border-line bg-surface-muted p-3 text-sm" role="status">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
          <p className="flex-1 font-medium text-ink">{status.message}</p>
          <button type="button" className="text-xs font-medium text-ink hover:underline" onClick={() => setCouponCode(null)}>
            Remove
          </button>
        </div>
      ) : (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (input.trim()) setCouponCode(input.trim().toUpperCase());
          }}
        >
          <label htmlFor="coupon" className="sr-only">
            Coupon code
          </label>
          <div className="relative flex-1">
            <Tag className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-ink" aria-hidden />
            <input
              id="coupon"
              value={input}
              onChange={(e) => setInput(e.target.value.toUpperCase())}
              placeholder="Coupon code"
              className="h-10 w-full rounded-full border border-input bg-white pr-3 pl-9 text-sm uppercase outline-none placeholder:normal-case focus:border-ink"
            />
          </div>
          <Button type="submit" variant="outline" disabled={quoteLoading || !input.trim()}>
            Apply
          </Button>
        </form>
      )}
      {couponCode && status && !status.ok && (
        <p className="flex items-start gap-2 text-sm text-destructive" role="alert">
          <XCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span className="flex-1">{status.message}</span>
          <button type="button" className="text-xs font-medium underline" onClick={() => setCouponCode(null)}>
            Clear
          </button>
        </p>
      )}
      {showOffers && offers.length > 0 && (
        <div>
          <p className="label-caps mb-2 text-muted-ink">Available offers</p>
          <ul className="space-y-2">
            {offers.map((o) => (
              <li key={o.code} className="flex items-center gap-3 rounded-xl border border-dashed border-ink/60 bg-white p-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm font-semibold text-ink">{o.code}</p>
                  <p className="text-xs text-muted-ink">
                    {o.description}
                    {o.minOrder > 0 && ` · min. ${rupees(o.minOrder)}`}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={couponCode === o.code && applied ? "secondary" : "outline"}
                  disabled={couponCode === o.code && !!applied}
                  onClick={() => {
                    setInput("");
                    setCouponCode(o.code);
                  }}
                >
                  {couponCode === o.code && applied ? "Applied" : "Apply"}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
