"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, MapPin, Truck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDay, rupees } from "@/lib/format";

type Result =
  | { ok: true; city: string; state: string; zone: string; standard: { fee: number; eta: string }; express: { fee: number; eta: string } | null; freeShippingAbove: number; cod: boolean; codMaxOrder: number }
  | { ok: false; error: string };

const KEY = "kc_pincode";

export function PincodeChecker() {
  const [pin, setPin] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);

  const check = async (p: string) => {
    setBusy(true);
    try {
      const r = await fetch(`/api/pincode?pincode=${p}`);
      const data = (await r.json()) as Result;
      setRes(data);
      if (data.ok) localStorage.setItem(KEY, p);
    } catch {
      setRes({ ok: false, error: "Couldn't check right now. Please try again." });
    }
    setBusy(false);
  };

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved) {
      setPin(saved);
      check(saved);
    }
  }, []);

  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-border">
      <p className="flex items-center gap-2 text-sm font-medium">
        <MapPin className="size-4 text-ink" aria-hidden /> Check delivery &amp; COD
      </p>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          check(pin);
        }}
      >
        <label htmlFor="pdp-pincode" className="sr-only">
          Pincode
        </label>
        <input
          id="pdp-pincode"
          inputMode="numeric"
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          placeholder="Enter 6-digit pincode"
          className="h-10 min-w-0 flex-1 rounded-full border border-input bg-canvas px-4 text-sm outline-none focus:border-ink focus:bg-white"
        />
        <Button type="submit" variant="outline" disabled={busy || pin.length !== 6}>
          {busy ? "Checking…" : "Check"}
        </Button>
      </form>
      {res && (
        <div className="mt-3 space-y-2 text-sm" aria-live="polite">
          {res.ok ? (
            <>
              <p className="flex items-start gap-2">
                <Truck className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
                <span>
                  Delivery to <strong>{res.city || res.state}</strong> by <strong>{formatDay(res.standard.eta)}</strong> (
                  {res.standard.fee === 0 ? "free" : `${rupees(res.standard.fee)}, free above ${rupees(res.freeShippingAbove)}`})
                  {res.express && (
                    <span className="block text-muted-ink">
                      Express by {formatDay(res.express.eta)} for {rupees(res.express.fee)}
                    </span>
                  )}
                </span>
              </p>
              <p className="flex items-start gap-2">
                {res.cod ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden /> : <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />}
                <span>Cash on Delivery available on orders up to {rupees(res.codMaxOrder)}</span>
              </p>
            </>
          ) : (
            <p className="flex items-center gap-2 text-destructive">
              <XCircle className="size-4" aria-hidden /> {res.error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
