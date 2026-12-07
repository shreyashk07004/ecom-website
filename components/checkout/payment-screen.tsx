"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, Building, CreditCard, Loader2, Lock, QrCode, RotateCcw, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { rupees } from "@/lib/format";
import { cn } from "@/lib/utils";

type Method = "UPI" | "CARD" | "NETBANKING";
type RazorpayHandlerResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: () => void) => void };

const BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "Bank of Baroda"];

export function PaymentScreen({ orderId, orderNumber, amount, initialMethod, provider, previousFailed, customer }: { orderId: string; orderNumber: string; amount: number; initialMethod: Method; provider: "mock" | "razorpay"; previousFailed: boolean; customer: { name: string; phone: string } }) {
  const router = useRouter();
  const [method, setMethod] = useState<Method>(initialMethod);
  const [busy, setBusy] = useState<"success" | "failure" | null>(null);
  const [error, setError] = useState<string | null>(previousFailed ? "Your last payment attempt failed. No money was deducted. Please try again." : null);
  const [bank, setBank] = useState(BANKS[0]);
  const errorRef = useRef<HTMLDivElement>(null);
  // The buttons sit below the fold on short screens, so bring a new error into view.
  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [error]);

  const verify = async (body: Record<string, unknown>) => {
    const res = await fetch(`/api/payments/${orderId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "verify", method, ...body }) });
    const data = await res.json();
    if (data.ok) {
      router.replace(`/order/${orderId}/success`);
      return;
    }
    setError(data.error ?? "Payment failed. Please try again.");
    setBusy(null);
  };

  const mockPay = async (outcome: "success" | "failure") => {
    setBusy(outcome);
    setError(null);
    await new Promise((r) => setTimeout(r, 1200)); // feel like a real gateway
    await verify({ mockOutcome: outcome });
  };

  const razorpayPay = async () => {
    setBusy("success");
    setError(null);
    const res = await fetch(`/api/payments/${orderId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "create" }) });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      setBusy(null);
      return;
    }
    const Razorpay = (window as unknown as { Razorpay?: RazorpayCtor }).Razorpay;
    if (!Razorpay) {
      setError("Couldn't load Razorpay. Check your connection and retry.");
      setBusy(null);
      return;
    }
    const rzp = new Razorpay({
      key: data.keyId,
      amount: data.amount * 100,
      currency: "INR",
      name: "Kesar & Co.",
      description: `Order ${orderNumber}`,
      order_id: data.razorpayOrderId,
      prefill: { name: customer.name, contact: customer.phone },
      theme: { color: "#533AFD" },
      handler: (r: RazorpayHandlerResponse) => verify({ razorpayOrderId: r.razorpay_order_id, razorpayPaymentId: r.razorpay_payment_id, razorpaySignature: r.razorpay_signature }),
      modal: { ondismiss: () => setBusy(null) },
    });
    rzp.on("payment.failed", () => {
      fetch(`/api/payments/${orderId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "verify", mockOutcome: "failure" }) }).catch(() => {});
      setError("Payment failed. Please try again.");
      setBusy(null);
    });
    rzp.open();
  };

  return (
    <div className="mx-auto max-w-lg">
      {provider === "razorpay" && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />}
      <div className="overflow-hidden rounded-lg bg-white shadow-xl shadow-ink/5 ring-1 ring-border">
        <div className="flex items-center justify-between bg-ink px-6 py-5 text-inverse">
          <div>
            <p className="text-xs tracking-widest text-inverse/60 uppercase">Paying Kesar &amp; Co.</p>
            <p className=" text-lg">Order {orderNumber}</p>
          </div>
          <p className="text-2xl font-semibold">{rupees(amount)}</p>
        </div>

        {error && (
          <div ref={errorRef} role="alert" className="flex scroll-mt-24 items-start gap-2 border-b border-destructive/20 bg-destructive/5 px-6 py-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
          </div>
        )}

        {provider === "razorpay" ? (
          <div className="space-y-4 p-6">
            <p className="text-sm text-muted-ink">You&apos;ll complete the payment securely on Razorpay (test mode).</p>
            <Button size="lg" className="w-full" disabled={!!busy} onClick={razorpayPay}>
              {busy ? <Loader2 className="animate-spin" aria-hidden /> : error ? <RotateCcw aria-hidden /> : <Lock aria-hidden />} {error ? "Retry payment" : `Pay ${rupees(amount)}`}
            </Button>
          </div>
        ) : (
          <>
            <div className="flex border-b border-border" role="tablist" aria-label="Payment method">
              {(
                [
                  ["UPI", Smartphone, "UPI"],
                  ["CARD", CreditCard, "Card"],
                  ["NETBANKING", Building, "Netbanking"],
                ] as const
              ).map(([m, Icon, label]) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={method === m}
                  onClick={() => setMethod(m)}
                  className={cn("flex flex-1 flex-col items-center gap-1 py-3 text-sm transition", method === m ? "border-b-2 border-ink font-medium text-ink" : "text-muted-ink hover:bg-canvas")}
                >
                  <Icon className="size-5" aria-hidden /> {label}
                </button>
              ))}
            </div>

            <div className="space-y-4 p-6" role="tabpanel">
              {method === "UPI" && (
                <>
                  <div className="flex items-center gap-4 rounded-2xl bg-canvas p-4">
                    <div className="flex size-20 items-center justify-center rounded-xl bg-white ring-1 ring-border">
                      <QrCode className="size-14 text-ink" aria-hidden />
                    </div>
                    <p className="text-sm text-muted-ink">Scan with any UPI app, or enter your UPI ID below to get a payment request.</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="upi-id">UPI ID</Label>
                    <Input id="upi-id" placeholder="yourname@okbank (demo, optional)" autoComplete="off" />
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-muted-ink">
                    {["Google Pay", "PhonePe", "Paytm", "BHIM"].map((a) => (
                      <span key={a} className="rounded-full bg-canvas px-3 py-1">{a}</span>
                    ))}
                  </div>
                </>
              )}
              {method === "CARD" && (
                <div className="space-y-3">
                  <p className="rounded-xl bg-surface-muted p-3 text-xs">Demo screen: leave these blank. No card details are collected or processed.</p>
                  <div className="space-y-1.5">
                    <Label htmlFor="card-name">Name on card</Label>
                    <Input id="card-name" placeholder={customer.name} autoComplete="off" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="card-number">Card number</Label>
                    <Input id="card-number" placeholder="•••• •••• •••• ••••" autoComplete="off" inputMode="numeric" disabled />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="card-exp">Expiry</Label>
                      <Input id="card-exp" placeholder="MM / YY" autoComplete="off" disabled />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="card-cvv">CVV</Label>
                      <Input id="card-cvv" placeholder="•••" autoComplete="off" disabled />
                    </div>
                  </div>
                </div>
              )}
              {method === "NETBANKING" && (
                <div className="space-y-1.5">
                  <Label htmlFor="bank">Choose your bank</Label>
                  <select id="bank" value={bank} onChange={(e) => setBank(e.target.value)} className="h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm">
                    {BANKS.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                  <p className="pt-1 text-xs text-muted-ink">You&apos;ll be redirected to {bank} to authorise the payment (simulated).</p>
                </div>
              )}

              <Button size="lg" className="w-full" disabled={!!busy} onClick={() => mockPay("success")}>
                {busy === "success" ? <Loader2 className="animate-spin" aria-hidden /> : <Lock aria-hidden />}
                {busy === "success" ? "Processing payment…" : `Pay ${rupees(amount)}`}
              </Button>
              <Button variant="outline" className="w-full" disabled={!!busy} onClick={() => mockPay("failure")}>
                {busy === "failure" ? <Loader2 className="animate-spin" aria-hidden /> : null}
                Simulate failure
              </Button>
            </div>
          </>
        )}
        <p className="flex items-center justify-center gap-1.5 border-t border-border bg-canvas/60 py-3 text-xs text-muted-ink">
          <Lock className="size-3" aria-hidden /> {provider === "razorpay" ? "Secured by Razorpay (test mode)" : "Mock payment gateway: no real money moves"}
        </p>
      </div>
      <p className="mt-4 text-center text-sm">
        <a href={`/account/orders/${orderId}`} className="text-ink hover:underline">
          Pay later and view order
        </a>
      </p>
    </div>
  );
}
