import type { QuoteJSON } from "@/lib/cart-server";
import { formatDay, rupees } from "@/lib/format";

function Row({ label, value, accent, muted }: { label: React.ReactNode; value: React.ReactNode; accent?: boolean; muted?: boolean }) {
  return (
    <div className="flex justify-between gap-4 py-1 text-sm">
      <dt className={muted ? "text-muted-ink" : ""}>{label}</dt>
      <dd className={accent ? "font-medium text-ink" : ""}>{value}</dd>
    </div>
  );
}

export function BillSummary({ quote, showShipping = true }: { quote: QuoteJSON; showShipping?: boolean }) {
  return (
    <div>
      <dl>
        <Row label={`Subtotal (${quote.itemCount} item${quote.itemCount === 1 ? "" : "s"})`} value={rupees(quote.subtotal)} />
        {quote.comboDiscount > 0 && <Row label="Combo discount (5%)" value={`− ${rupees(quote.comboDiscount)}`} accent />}
        {quote.couponDiscount > 0 && <Row label={`Coupon ${quote.coupon?.code}`} value={`− ${rupees(quote.couponDiscount)}`} accent />}
        {showShipping && (
          <Row
            label={quote.shippingMethod === "EXPRESS" ? "Express shipping" : "Shipping"}
            value={
              quote.shippingPending ? (
                <span className="text-muted-ink">{quote.shippingFree ? <span className="font-medium text-ink">FREE</span> : "Calculated at checkout"}</span>
              ) : quote.shippingFee === 0 ? (
                <span className="font-medium text-ink">FREE</span>
              ) : (
                rupees(quote.shippingFee)
              )
            }
          />
        )}
        {quote.giftWrapFee > 0 && <Row label="Gift wrap" value={rupees(quote.giftWrapFee)} />}
        {quote.codFee > 0 && <Row label="Cash on Delivery fee" value={rupees(quote.codFee)} />}
      </dl>
      <div className="mt-2 flex items-baseline justify-between border-t border-dashed border-border pt-3">
        <span className="font-semibold">Total</span>
        <span className="text-xl font-semibold">{rupees(quote.total)}</span>
      </div>
      {quote.youSave > 0 && <p className="mt-1 text-right text-xs font-medium text-ink">You save {rupees(quote.youSave)} on this order</p>}
      {quote.eta && !quote.shippingPending && <p className="mt-1 text-right text-xs text-muted-ink">Estimated delivery by {formatDay(quote.eta)}</p>}
    </div>
  );
}
