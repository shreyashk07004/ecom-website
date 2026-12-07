import type { Metadata } from "next";
import { Barcode } from "@/components/print/barcode";
import { PrintBar } from "@/components/print/print-bar";
import { Logo } from "@/components/site/logo";
import { requireAdmin } from "@/lib/auth";
import { formatDate, parseJson, rupees } from "@/lib/format";
import { ordersForPrint, parseIds } from "@/lib/print-data";
import type { AddressSnapshot } from "@/lib/types";

export const metadata: Metadata = { title: "Packing slips", robots: { index: false } };

export default async function PackingSlips({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const orders = await ordersForPrint(parseIds(await searchParams));
  return (
    <>
      <PrintBar title={`Packing slips (${orders.length})`} back="/admin/packing" />
      {orders.length === 0 && <p className="p-10 text-center text-muted-ink">No orders selected.</p>}
      {orders.map((o) => {
        const a = parseJson<AddressSnapshot | null>(o.addressSnapshot, null);
        return (
          <article key={o.id} className="print-break mx-auto max-w-3xl border-b border-dashed border-border p-8 text-sm">
            <header className="flex items-start justify-between gap-4">
              <div>
                <Logo />
                <p className="mt-1 text-xs text-muted-ink">Packing slip</p>
              </div>
              <div className="text-right">
                <Barcode value={o.orderNumber} className="ml-auto h-12 w-48" />
                <p className="mt-1 font-mono text-lg font-semibold">{o.orderNumber}</p>
                <p className="text-xs">{formatDate(o.createdAt)} · {o.shippingMethod}</p>
              </div>
            </header>
            {a && (
              <p className="mt-4">
                <strong>{a.name}</strong> · {a.phone}
                <br />
                {a.line1}{a.line2 && `, ${a.line2}`}, {a.city}, {a.state} {a.pincode}
              </p>
            )}
            <table className="mt-4 w-full border-collapse">
              <thead>
                <tr className="border-b border-ink text-left text-xs uppercase">
                  <th className="w-8 py-1.5">✓</th>
                  <th className="py-1.5">Item</th>
                  <th className="py-1.5">SKU</th>
                  <th className="py-1.5 text-right">Qty</th>
                  {!o.isGift && <th className="py-1.5 text-right">Amount</th>}
                </tr>
              </thead>
              <tbody>
                {o.items.map((i) => (
                  <tr key={i.id} className="border-b border-border align-top">
                    <td className="py-1.5"><span className="inline-block size-4 border border-ink" /></td>
                    <td className="py-1.5">
                      {i.nameSnapshot} <span className="text-muted-ink">({i.variantLabel})</span>
                      {i.giftWrap && <strong> · GIFT WRAP</strong>}
                      {i.hamper && (
                        <ul className="mt-1 text-xs text-muted-ink">
                          {i.hamper.items.map((h) => <li key={h.id}>– {h.variant.product.name} {h.variant.label} × {h.quantity * i.qty}</li>)}
                        </ul>
                      )}
                    </td>
                    <td className="py-1.5 font-mono text-xs">{i.variant?.sku ?? "HAMPER"}</td>
                    <td className="py-1.5 text-right font-semibold">{i.qty}</td>
                    {!o.isGift && <td className="py-1.5 text-right">{rupees(i.lineTotal)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
            {o.isGift && (
              <div className="mt-4 rounded-xl border-2 border-dashed border-ink p-4">
                <p className="font-semibold">🎁 Gift order: prices hidden{o.giftWrapFee > 0 && ", gift wrap whole order"}</p>
                {o.giftMessage && <p className="mt-1 text-lg italic">“{o.giftMessage}”</p>}
              </div>
            )}
            {o.paymentMethod === "COD" && <p className="mt-4 text-base font-bold">COLLECT CASH: {rupees(o.total)}</p>}
            {o.notes && <p className="mt-2 text-xs">Note: {o.notes}</p>}
          </article>
        );
      })}
    </>
  );
}
