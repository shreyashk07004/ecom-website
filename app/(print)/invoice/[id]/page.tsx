import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintBar } from "@/components/print/print-bar";
import { Logo } from "@/components/site/logo";
import { requireUser } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import { db } from "@/lib/db";
import { formatDate, parseJson, rupees } from "@/lib/format";
import type { AddressSnapshot } from "@/lib/types";

export const metadata: Metadata = { title: "Invoice", robots: { index: false } };

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/invoice/${id}`);
  const order = await db.order.findFirst({ where: { id, ...(user.role === "ADMIN" ? {} : { userId: user.id }) }, include: { items: true } });
  if (!order) notFound();
  const addr = parseJson<AddressSnapshot | null>(order.addressSnapshot, null);
  // Prices are GST-inclusive (5% on packaged food in this demo): show the tax component.
  const taxable = Math.round(order.total / 1.05);
  const gst = order.total - taxable;
  return (
    <>
      <PrintBar title={`Invoice ${order.orderNumber}`} back={user.role === "ADMIN" ? `/admin/orders/${order.id}` : `/account/orders/${order.id}`} />
      <article className="mx-auto max-w-3xl p-6 text-sm sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-5">
          <div>
            <Logo />
            <p className="mt-2 text-xs text-muted-ink">
              {BRAND.address}
              <br />
              {BRAND.phone} · {BRAND.email}
              <br />
              GSTIN: 27ABCDE1234F1Z5 (demo) · FSSAI: 11519999000000 (demo)
            </p>
          </div>
          <div className="text-right">
            <h1 className=" text-2xl">Tax invoice</h1>
            <p className="mt-1">Invoice #: INV-{order.orderNumber.replace("KC-", "")}</p>
            <p>Order #: {order.orderNumber}</p>
            <p>Date: {formatDate(order.createdAt)}</p>
            <p>Payment: {order.paymentMethod === "COD" ? "Cash on Delivery" : order.paymentMethod} ({order.paymentStatus.toLowerCase()})</p>
          </div>
        </header>
        {addr && (
          <section className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="label-caps text-muted-ink">Bill &amp; ship to</p>
              <p className="mt-1 font-medium">{addr.name}</p>
              <p>{addr.line1}{addr.line2 && `, ${addr.line2}`}</p>
              <p>{addr.city}, {addr.state} {addr.pincode}</p>
              <p>Phone: {addr.phone}</p>
            </div>
          </section>
        )}
        <table className="mt-6 w-full border-collapse">
          <thead>
            <tr className="border-b border-ink text-left text-xs uppercase">
              <th className="py-2">#</th>
              <th className="py-2">Item</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Rate</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((i, n) => (
              <tr key={i.id} className="border-b border-border">
                <td className="py-2 align-top">{n + 1}</td>
                <td className="py-2">
                  {i.nameSnapshot}
                  <span className="block text-xs text-muted-ink">{i.variantLabel}{i.giftWrap && " · gift wrapped"}</span>
                </td>
                <td className="py-2 text-right">{i.qty}</td>
                <td className="py-2 text-right">{rupees(i.unitPrice)}</td>
                <td className="py-2 text-right">{rupees(i.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="mt-4 ml-auto w-full max-w-xs space-y-1">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{rupees(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between"><dt>Discount{order.couponCode && ` (${order.couponCode})`}</dt><dd>− {rupees(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Shipping</dt><dd>{rupees(order.shippingFee)}</dd></div>
          {order.giftWrapFee > 0 && <div className="flex justify-between"><dt>Gift wrap</dt><dd>{rupees(order.giftWrapFee)}</dd></div>}
          {order.codFee > 0 && <div className="flex justify-between"><dt>COD fee</dt><dd>{rupees(order.codFee)}</dd></div>}
          <div className="flex justify-between border-t-2 border-ink pt-1 text-base font-semibold"><dt>Total</dt><dd>{rupees(order.total)}</dd></div>
          <div className="flex justify-between text-xs text-muted-ink"><dt>Includes GST @5%</dt><dd>{rupees(gst)}</dd></div>
        </dl>
        <footer className="mt-10 border-t border-border pt-4 text-center text-xs text-muted-ink">
          Thank you for shopping with Kesar &amp; Co. This is a computer-generated invoice and needs no signature. Demo store; not a real tax document.
        </footer>
      </article>
    </>
  );
}
