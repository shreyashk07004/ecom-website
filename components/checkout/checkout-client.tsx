"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Banknote, Building, Check, CreditCard, Gift, Loader2, MapPin, Pencil, Smartphone, Truck, Zap } from "lucide-react";
import { toast } from "sonner";
import { OtpLogin } from "@/components/auth/otp-login";
import { BillSummary } from "@/components/cart/bill-summary";
import { CouponBox } from "@/components/cart/coupon-box";
import { useCart } from "@/components/providers/cart-provider";
import { useSession } from "@/components/providers/session-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { QuoteJSON } from "@/lib/cart-server";
import { formatDay, rupees } from "@/lib/format";
import type { PaymentMethod, ShippingMethod } from "@/lib/types";
import { cn } from "@/lib/utils";

type SavedAddress = { id: string; name: string; phone: string; line1: string; line2: string | null; landmark: string | null; city: string; state: string; pincode: string; isDefault: boolean };
type NewAddress = { name: string; phone: string; line1: string; line2: string; landmark: string; city: string; state: string; pincode: string };
type PinInfo = { ok: true; city: string; state: string; zone: string; standard: { fee: number; eta: string; days: string }; express: { fee: number; eta: string; days: string } | null } | { ok: false; error: string };

const STEPS = ["Address", "Shipping", "Gift options", "Payment", "Review"] as const;

const EMPTY: NewAddress = { name: "", phone: "", line1: "", line2: "", landmark: "", city: "", state: "", pincode: "" };

function Section({ i, step, setStep, children, summary }: { i: number; step: number; setStep: (n: number) => void; children: React.ReactNode; summary?: React.ReactNode }) {
return (
  <section aria-labelledby={`step-${i}`} className={cn("rounded-lg bg-white ring-1 ring-border", step === i && "ring-2 ring-ink/80")}>
    <header className="flex items-center gap-3 p-5">
      <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold", step > i ? "bg-action text-white" : step === i ? "bg-ink text-white" : "bg-canvas text-muted-ink")}>
        {step > i ? <Check className="size-4" aria-hidden /> : i + 1}
      </span>
      <h2 id={`step-${i}`} className="flex-1 heading-sm">
        {STEPS[i]}
      </h2>
      {step > i && (
        <button type="button" onClick={() => setStep(i)} className="flex items-center gap-1 text-sm text-ink hover:underline">
          <Pencil className="size-3.5" aria-hidden /> Edit
        </button>
      )}
    </header>
    {step > i && summary && <div className="-mt-2 px-5 pb-5 pl-15 text-sm text-muted-ink">{summary}</div>}
    {step === i && <div className="border-t border-border p-5">{children}</div>}
  </section>
);
}

export function CheckoutClient({ addresses, storeOpen }: { addresses: SavedAddress[]; storeOpen: boolean }) {
  const router = useRouter();
  const { user } = useSession();
  const { items, couponCode, ready, clear } = useCart();
  const [step, setStep] = useState(0);
  const [addressId, setAddressId] = useState<string | null>(addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? null);
  const [adding, setAdding] = useState(addresses.length === 0);
  const [form, setForm] = useState<NewAddress>({ ...EMPTY, name: user?.name ?? "", phone: user?.phone ?? "" });
  const [pinInfo, setPinInfo] = useState<PinInfo | null>(null);
  const [shipping, setShipping] = useState<ShippingMethod>("STANDARD");
  const [isGift, setIsGift] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const [giftWrap, setGiftWrap] = useState(false);
  const [payment, setPayment] = useState<PaymentMethod>("UPI");
  const [quote, setQuote] = useState<QuoteJSON | null>(null);
  const [placing, setPlacing] = useState(false);

  const selected = adding ? null : addresses.find((a) => a.id === addressId) ?? null;
  const pincode = selected?.pincode ?? (form.pincode.length === 6 ? form.pincode : "");

  // Pincode lookup → city/state autofill + shipping options
  useEffect(() => {
    if (pincode.length !== 6) {
      setPinInfo(null);
      return;
    }
    fetch(`/api/pincode?pincode=${pincode}`)
      .then((r) => r.json())
      .then((d: PinInfo) => {
        setPinInfo(d);
        if (d.ok && adding) setForm((f) => ({ ...f, city: f.city || d.city, state: d.state }));
        if (d.ok && !d.express) setShipping("STANDARD");
      })
      .catch(() => {});
  }, [pincode, adding]);

  // Live server quote
  useEffect(() => {
    if (!ready || !items.length) return;
    const ctrl = new AbortController();
    fetch("/api/cart/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, couponCode, pincode: pincode || null, shippingMethod: shipping, paymentMethod: payment, orderGiftWrap: giftWrap }),
      signal: ctrl.signal,
    })
      .then((r) => r.json())
      .then((q: QuoteJSON) => {
        setQuote(q);
        if (!q.codAvailable && payment === "COD") setPayment("UPI");
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [items, couponCode, pincode, shipping, payment, giftWrap, ready, user]);

  const addressValid = useMemo(() => {
    if (!adding) return !!selected;
    return form.name.trim().length >= 2 && /^[6-9]\d{9}$/.test(form.phone) && form.line1.trim().length >= 3 && form.city.trim().length >= 2 && form.state.trim().length >= 2 && pinInfo?.ok === true;
  }, [adding, selected, form, pinInfo]);

  if (ready && items.length === 0 && !placing) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="display-lg">Your cart is empty</h1>
        <p className="mt-2 text-muted-ink">Add a few things before checking out.</p>
        <Link href="/shop" className={buttonVariants({ size: "lg", className: "mt-6" })}>
          Continue shopping
        </Link>
      </div>
    );
  }

  const placeOrder = async () => {
    if (!quote) return;
    setPlacing(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items,
        addressId: adding ? null : addressId,
        address: adding ? form : null,
        shippingMethod: shipping,
        paymentMethod: payment,
        couponCode: quote.coupon?.ok ? couponCode : null,
        isGift,
        giftMessage: isGift ? giftMessage : null,
        orderGiftWrap: giftWrap,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPlacing(false);
      toast.error(data.error ?? "Couldn't place the order");
      return;
    }
    clear();
    router.push(data.paymentMethod === "COD" ? `/order/${data.orderId}/success` : `/pay/${data.orderId}`);
  };

  const shipLabel = (m: ShippingMethod) => {
    if (!pinInfo?.ok) return null;
    const opt = m === "EXPRESS" ? pinInfo.express : pinInfo.standard;
    if (!opt) return null;
    const free = m === "STANDARD" && quote && (quote.subtotal >= quote.settings.freeShippingAbove || quote.coupon?.freeShipping);
    return { fee: free ? 0 : opt.fee, eta: opt.eta, days: opt.days };
  };

  const addr = selected ?? (adding ? form : null);
  const field = (k: keyof NewAddress, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={`addr-${k}`}>{label}</Label>
      <Input id={`addr-${k}`} value={form[k]} onChange={(e) => setForm({ ...form, [k]: k === "phone" || k === "pincode" ? e.target.value.replace(/\D/g, "") : e.target.value })} {...props} />
    </div>
  );

  return (
    <div className="container-page py-8 pb-16">
      <h1 className="display-lg">Checkout</h1>
      <ol className="no-scrollbar mt-4 mb-6 flex gap-2 overflow-x-auto text-xs" aria-label="Checkout progress">
        {STEPS.map((s, i) => (
          <li key={s} className={cn("shrink-0 rounded-full px-3 py-1.5", i === step ? "bg-ink text-white" : i < step ? "bg-surface-muted text-ink" : "bg-white text-muted-ink ring-1 ring-border")} aria-current={i === step ? "step" : undefined}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>
      {!storeOpen && <p className="mb-4 rounded-2xl bg-surface-muted p-4 text-sm font-medium">Ordering is paused right now. You can review your cart but can&apos;t place an order until we reopen.</p>}

      <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          {/* 1. Address */}
          <Section
            i={0} step={step} setStep={setStep}
            summary={
              addr && (
                <>
                  <strong className="text-ink">{addr.name}</strong>, {addr.line1}, {addr.city}, {addr.state} {addr.pincode}
                </>
              )
            }
          >
            {addresses.length > 0 && (
              <div className="mb-4 space-y-2" role="radiogroup" aria-label="Saved addresses">
                {addresses.map((a) => (
                  <label key={a.id} className={cn("flex cursor-pointer gap-3 rounded-2xl p-4 ring-1 ring-border", !adding && addressId === a.id && "bg-canvas ring-2 ring-ink")}>
                    <input
                      type="radio"
                      name="address"
                      className="mt-1 size-4 accent-black"
                      checked={!adding && addressId === a.id}
                      onChange={() => {
                        setAddressId(a.id);
                        setAdding(false);
                      }}
                    />
                    <span className="text-sm">
                      <span className="font-medium">
                        {a.name} {a.isDefault && <span className="ml-1 rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-semibold uppercase">Default</span>}
                      </span>
                      <span className="block text-muted-ink">
                        {a.line1}
                        {a.line2 && `, ${a.line2}`}
                        {a.landmark && `, ${a.landmark}`}, {a.city}, {a.state} {a.pincode}
                      </span>
                      <span className="block text-muted-ink">Phone: {a.phone}</span>
                    </span>
                  </label>
                ))}
                <button type="button" onClick={() => setAdding(true)} className={cn("w-full rounded-2xl border border-dashed border-ink/30 p-3 text-sm font-medium hover:bg-canvas", adding && "border-ink bg-canvas")}>
                  + Add a new address
                </button>
              </div>
            )}
            {adding && (
              <div className="grid gap-4 sm:grid-cols-2">
                {field("name", "Full name *", { autoComplete: "name" })}
                {field("phone", "Mobile number *", { inputMode: "numeric", maxLength: 10, autoComplete: "tel-national" })}
                <div className="space-y-1.5">
                  <Label htmlFor="addr-pincode">Pincode *</Label>
                  <Input id="addr-pincode" inputMode="numeric" maxLength={6} autoComplete="postal-code" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, ""), city: "", state: "" })} />
                  {pinInfo && (
                    <p className={cn("text-xs", pinInfo.ok ? "text-ink" : "text-destructive")} aria-live="polite">
                      {pinInfo.ok ? `✓ ${pinInfo.city ? pinInfo.city + ", " : ""}${pinInfo.state} · ${pinInfo.zone} zone` : pinInfo.error}
                    </p>
                  )}
                </div>
                {field("line1", "House / flat, building, street *", { autoComplete: "address-line1", className: "sm:col-span-2" })}
                {field("line2", "Area / locality", { autoComplete: "address-line2" })}
                {field("landmark", "Landmark")}
                {field("city", "City *", { autoComplete: "address-level2" })}
                {field("state", "State *", { autoComplete: "address-level1" })}
              </div>
            )}
            <Button size="lg" className="mt-5 w-full sm:w-auto" disabled={!addressValid} onClick={() => setStep(1)}>
              Deliver here
            </Button>
          </Section>

          {/* 2. Shipping */}
          <Section i={1} step={step} setStep={setStep} summary={<>{shipping === "EXPRESS" ? "Express" : "Standard"} delivery{shipLabel(shipping) && ` · by ${formatDay(shipLabel(shipping)!.eta)}`}</>}>
            <div className="space-y-2" role="radiogroup" aria-label="Shipping method">
              {(["STANDARD", "EXPRESS"] as const).map((m) => {
                const info = shipLabel(m);
                const Icon = m === "EXPRESS" ? Zap : Truck;
                return (
                  <label key={m} className={cn("flex cursor-pointer items-center gap-3 rounded-2xl p-4 ring-1 ring-border", shipping === m && "bg-canvas ring-2 ring-ink", !info && "cursor-not-allowed opacity-50")}>
                    <input type="radio" name="shipping" className="size-4 accent-black" disabled={!info} checked={shipping === m} onChange={() => setShipping(m)} />
                    <Icon className="size-5 text-ink" aria-hidden />
                    <span className="flex-1 text-sm">
                      <span className="font-medium">{m === "EXPRESS" ? "Express delivery" : "Standard delivery"}</span>
                      <span className="block text-muted-ink">{info ? `${info.days} days · arrives by ${formatDay(info.eta)}` : "Not available for this pincode"}</span>
                    </span>
                    {info && <span className="text-sm font-semibold">{info.fee === 0 ? <span className="text-ink">FREE</span> : rupees(info.fee)}</span>}
                  </label>
                );
              })}
            </div>
            <Button size="lg" className="mt-5" onClick={() => setStep(2)}>
              Continue
            </Button>
          </Section>

          {/* 3. Gift */}
          <Section i={2} step={step} setStep={setStep} summary={isGift ? <>Gift order{giftWrap && " · gift wrapped"}{giftMessage && ` · “${giftMessage}”`}</> : "Not a gift"}>
            <label htmlFor="is-gift" className="flex cursor-pointer items-center gap-3 rounded-2xl p-4 ring-1 ring-border has-checked:ring-2 has-checked:ring-ink">
              <input id="is-gift" type="checkbox" className="size-4 accent-black" checked={isGift} onChange={(e) => setIsGift(e.target.checked)} />
              <Gift className="size-5 text-ink" aria-hidden />
              <span className="text-sm">
                <span className="font-medium">This is a gift</span>
                <span className="block text-muted-ink">We&apos;ll hide prices on the packing slip and add your message.</span>
              </span>
            </label>
            {isGift && (
              <div className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="gift-msg">Gift message</Label>
                  <Textarea id="gift-msg" maxLength={200} value={giftMessage} onChange={(e) => setGiftMessage(e.target.value)} placeholder="Wishing you a sweet Diwali! – Priya" />
                </div>
                <label htmlFor="order-wrap" className="flex cursor-pointer items-center gap-3 text-sm">
                  <input id="order-wrap" type="checkbox" className="size-4 accent-black" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} />
                  Gift wrap the whole order (+{rupees(quote?.settings.giftWrapFee ?? 49)})
                </label>
              </div>
            )}
            <Button size="lg" className="mt-5" onClick={() => setStep(3)}>
              Continue
            </Button>
          </Section>

          {/* 4. Payment */}
          <Section i={3} step={step} setStep={setStep} summary={{ UPI: "UPI", CARD: "Credit / debit card", NETBANKING: "Netbanking", COD: "Cash on Delivery" }[payment]}>
            <div className="space-y-2" role="radiogroup" aria-label="Payment method">
              {(
                [
                  ["UPI", Smartphone, "UPI", "Google Pay, PhonePe, Paytm, BHIM"],
                  ["CARD", CreditCard, "Credit / debit card", "Visa, Mastercard, RuPay"],
                  ["NETBANKING", Building, "Netbanking", "All major Indian banks"],
                  ["COD", Banknote, "Cash on Delivery", `+${rupees(quote?.settings.codFee ?? 40)} handling fee`],
                ] as const
              )
                .filter(([m]) => m !== "COD" || quote?.codAvailable)
                .map(([m, Icon, title, sub]) => (
                  <label key={m} className={cn("flex cursor-pointer items-center gap-3 rounded-2xl p-4 ring-1 ring-border", payment === m && "bg-canvas ring-2 ring-ink")}>
                    <input type="radio" name="payment" className="size-4 accent-black" checked={payment === m} onChange={() => setPayment(m)} />
                    <Icon className="size-5 text-ink" aria-hidden />
                    <span className="text-sm">
                      <span className="font-medium">{title}</span>
                      <span className="block text-muted-ink">{sub}</span>
                    </span>
                  </label>
                ))}
            </div>
            {quote && !quote.codAvailable && <p className="mt-3 text-xs text-muted-ink">Cash on Delivery is available on orders up to {rupees(quote.settings.codMaxOrder)}.</p>}
            <Button size="lg" className="mt-5" onClick={() => setStep(4)}>
              Review order
            </Button>
          </Section>

          {/* 5. Review */}
          <Section i={4} step={step} setStep={setStep}>
            {quote && (
              <ul className="divide-y divide-border">
                {quote.lines.map((l) => (
                  <li key={l.key} className="flex items-center gap-3 py-3">
                    <Image src={l.image} alt="" width={56} height={56} className="rounded-xl bg-canvas" />
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="font-medium">{l.name}</p>
                      <p className="text-muted-ink">
                        {l.label} × {l.qty}
                        {l.giftWrap && " · gift wrapped"}
                      </p>
                      {!l.inStock && <p className="text-destructive">Not enough stock. Please update your cart.</p>}
                    </div>
                    <span className="text-sm font-medium">{rupees(l.unitPrice * l.qty)}</span>
                  </li>
                ))}
              </ul>
            )}
            {addr && (
              <p className="mt-3 flex gap-2 rounded-2xl bg-canvas p-3 text-sm">
                <MapPin className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
                <span>
                  Delivering to <strong>{addr.name}</strong>, {addr.line1}, {addr.city} {addr.pincode}
                </span>
              </p>
            )}
            {!user ? (
              <div className="mt-5 rounded-2xl bg-canvas p-5">
                <p className="mb-3 font-medium">Verify your phone number to place the order</p>
                <OtpLogin compact onSuccess={() => router.refresh()} />
              </div>
            ) : (
              <Button size="lg" className="mt-5 w-full" disabled={placing || !storeOpen || !quote || quote.lines.some((l) => !l.inStock) || !!(quote.coupon && !quote.coupon.ok)} onClick={placeOrder}>
                {placing && <Loader2 className="animate-spin" aria-hidden />}
                {payment === "COD" ? `Place order · ${quote ? rupees(quote.total) : ""}` : `Continue to payment · ${quote ? rupees(quote.total) : ""}`}
              </Button>
            )}
            {quote?.coupon && !quote.coupon.ok && <p className="mt-2 text-sm text-destructive">Remove the invalid coupon to continue: {quote.coupon.message}</p>}
            <p className="mt-3 text-center text-xs text-muted-ink">
              By placing this order you agree to our{" "}
              <Link href="/terms" className="underline">
                terms
              </Link>{" "}
              and{" "}
              <Link href="/refund-policy" className="underline">
                refund policy
              </Link>
              .
            </p>
          </Section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-lg bg-white p-5 ring-1 ring-border">
            <h2 className="mb-3 heading-md">Order summary</h2>
            {quote ? <BillSummary quote={quote} /> : <Loader2 className="mx-auto animate-spin text-muted-ink" aria-label="Loading" />}
          </div>
          <div className="rounded-lg bg-white p-5 ring-1 ring-border">
            <h2 className="mb-3 heading-sm">Have a coupon?</h2>
            <CouponBox />
          </div>
        </aside>
      </div>
    </div>
  );
}
