import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gift, MapPin, Truck } from "lucide-react";
import { OrderActions } from "@/components/account/order-actions";
import { PaymentBadge, StatusBadge, StatusTimeline } from "@/components/account/status-timeline";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, formatDay, parseJson, rupees } from "@/lib/format";
import { canCancel, canReturn } from "@/lib/orders";
import type { AddressSnapshot } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, select: { orderNumber: true } });
  return { title: o ? `Order ${o.orderNumber}` : "Order" };
}

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireUser(`/account/orders/${id}`);
  const order = await db.order.findFirst({
    where: { id, userId: u.id },
    include: { items: true, history: { orderBy: { createdAt: "asc" } } },
  });
  if (!order) notFound();
  const addr = parseJson<AddressSnapshot | null>(order.addressSnapshot, null);
  const payable = order.paymentMethod !== "COD" && order.paymentStatus !== "PAID" && order.status !== "CANCELLED";

  return (
    <div className="space-y-5">
      <Link href="/account/orders" className="text-sm text-ink hover:underline">← All orders</Link>
      <div className="rounded-lg bg-white p-6 ring-1 ring-border">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="display-md">Order {order.orderNumber}</h2>
            <p className="text-sm text-muted-ink">Placed on {formatDate(order.createdAt)}</p>
          </div>
          <div className="flex gap-2">
            <StatusBadge status={order.status} />
            <PaymentBadge status={order.paymentStatus} />
          </div>
        </div>
        {payable && order.paymentStatus === "FAILED" && <p className="mt-4 rounded-xl bg-destructive/5 p-3 text-sm text-destructive">Your payment didn&apos;t go through. No money was deducted. Please retry to confirm the order.</p>}
        <div className="mt-5">
          <OrderActions orderId={order.id} cancellable={canCancel(order.status)} returnable={canReturn(order)} payable={payable} />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-[1fr_1.1fr]">
        <section className="rounded-lg bg-white p-6 ring-1 ring-border" aria-labelledby="tl">
          <h3 id="tl" className="mb-4 heading-sm">Order status</h3>
          <StatusTimeline status={order.status} history={order.history} />
          {order.trackingNumber && (
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-canvas p-4 text-sm">
              <Truck className="size-5 text-ink" aria-hidden />
              <div className="flex-1">
                <p className="font-medium">{order.courierName}</p>
                <p className="font-mono text-xs text-muted-ink">{order.trackingNumber}</p>
              </div>
              <Link href={`/track/${order.trackingNumber}`} className="font-medium text-ink hover:underline">Track shipment</Link>
            </div>
          )}
          {order.estimatedDelivery && !["DELIVERED", "CANCELLED", "RETURNED", "RETURN_REQUESTED"].includes(order.status) && (
            <p className="mt-3 text-sm text-muted-ink">Estimated delivery: <strong className="text-ink">{formatDay(order.estimatedDelivery)}</strong></p>
          )}
          {order.returnReason && <p className="mt-3 text-sm text-muted-ink">Return reason: {order.returnReason}</p>}
        </section>

        <section className="space-y-5" aria-label="Order details">
          <div className="rounded-lg bg-white p-6 ring-1 ring-border">
            <h3 className="mb-2 heading-sm">Items</h3>
            <ul className="divide-y divide-border">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-3">
                  <Image src={i.image || "/products/placeholder.svg"} alt="" width={52} height={52} className="rounded-xl bg-canvas" />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium">{i.nameSnapshot}</p>
                    <p className="text-muted-ink">{i.variantLabel} × {i.qty}{i.giftWrap && " · gift wrapped"}</p>
                  </div>
                  <span className="text-sm font-medium">{rupees(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-2 space-y-1 border-t border-dashed border-border pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{rupees(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-ink"><dt>Discount{order.couponCode && ` (${order.couponCode})`}</dt><dd>− {rupees(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Shipping ({order.shippingMethod.toLowerCase()})</dt><dd>{order.shippingFee ? rupees(order.shippingFee) : "FREE"}</dd></div>
              {order.giftWrapFee > 0 && <div className="flex justify-between"><dt>Gift wrap</dt><dd>{rupees(order.giftWrapFee)}</dd></div>}
              {order.codFee > 0 && <div className="flex justify-between"><dt>COD fee</dt><dd>{rupees(order.codFee)}</dd></div>}
              <div className="flex justify-between pt-1 text-base font-semibold"><dt>Total</dt><dd>{rupees(order.total)}</dd></div>
            </dl>
          </div>
          {addr && (
            <div className="rounded-lg bg-white p-6 text-sm ring-1 ring-border">
              <h3 className="mb-2 flex items-center gap-2 heading-sm"><MapPin className="size-4 text-ink" aria-hidden /> Delivery address</h3>
              <p className="font-medium">{addr.name}</p>
              <p className="text-muted-ink">{addr.line1}{addr.line2 && `, ${addr.line2}`}{addr.landmark && `, ${addr.landmark}`}</p>
              <p className="text-muted-ink">{addr.city}, {addr.state} {addr.pincode}</p>
              <p className="text-muted-ink">Phone: {addr.phone}</p>
              {order.isGift && (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-surface-muted p-3">
                  <Gift className="mt-0.5 size-4 text-ink" aria-hidden />
                  <span>Gift order{order.giftMessage && <>: “{order.giftMessage}”</>}</span>
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
