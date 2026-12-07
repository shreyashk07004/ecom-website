import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gift } from "lucide-react";
import { PaymentBadge, StatusBadge, StatusTimeline } from "@/components/account/status-timeline";
import { OrderManager } from "@/components/admin/order-manager";
import { Panel } from "@/components/admin/page-header";
import { SITE_URL } from "@/lib/brand";
import { db } from "@/lib/db";
import { formatDateTime, formatDay, parseJson, rupees } from "@/lib/format";
import { nextStatus } from "@/lib/orders";
import { STATUS_LABEL, type AddressSnapshot, type OrderStatus } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, select: { orderNumber: true } });
  return { title: o?.orderNumber ?? "Order" };
}

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await db.order.findUnique({ where: { id }, include: { items: { include: { variant: true } }, history: { orderBy: { createdAt: "asc" } }, user: true } });
  if (!order) notFound();
  const a = parseJson<AddressSnapshot | null>(order.addressSnapshot, null);
  const previous = await db.order.count({ where: { userId: order.userId, id: { not: order.id } } });
  const first = order.user.name.split(" ")[0];
  const statusLine: Record<string, string> = {
    PLACED: "we've received your order",
    CONFIRMED: "your order is confirmed and our kitchen has started on it",
    PACKED: "your order is packed and will ship soon",
    SHIPPED: `your order has shipped with ${order.courierName} (tracking ${order.trackingNumber}). Track it here: ${SITE_URL}/track/${order.trackingNumber}`,
    OUT_FOR_DELIVERY: "your order is out for delivery today",
    DELIVERED: "your order has been delivered. We hope you love it! Reply with a photo, we'd love to see",
    CANCELLED: "your order has been cancelled. Any payment will be refunded in 5–7 days",
    RETURN_REQUESTED: "we've received your return request and will arrange a pickup",
    RETURNED: "your return is complete and the refund has been initiated",
  };
  const whatsappText = `Namaste ${first}! 🙏 Update on your Kesar & Co. order ${order.orderNumber}: ${statusLine[order.status] ?? STATUS_LABEL[order.status as OrderStatus]}.`;

  return (
    <>
      <Link href="/admin/orders" className="text-sm text-ink hover:underline">← Orders</Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center gap-3">
        <h1 className="font-mono display-md font-semibold sm:text-3xl">{order.orderNumber}</h1>
        <StatusBadge status={order.status} />
        <PaymentBadge status={order.paymentStatus} />
        <span className="text-sm text-muted-ink">{formatDateTime(order.createdAt)}</span>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Panel title="Actions">
            <OrderManager
              order={{ id: order.id, orderNumber: order.orderNumber, status: order.status, paymentStatus: order.paymentStatus, courierName: order.courierName, trackingNumber: order.trackingNumber, notes: order.notes, phone: order.user.phone }}
              next={nextStatus(order.status)}
              whatsappText={whatsappText}
            />
          </Panel>
          <Panel title={`Items (${order.items.length})`}>
            <ul className="divide-y divide-border">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-3 text-sm">
                  <Image src={i.image || "/products/placeholder.svg"} alt="" width={48} height={48} className="rounded-xl bg-canvas" />
                  <div className="flex-1">
                    <p className="font-medium">{i.nameSnapshot}</p>
                    <p className="text-xs text-muted-ink">{i.variantLabel} · {i.variant?.sku ?? "Hamper"}{i.giftWrap && " · gift wrap"}</p>
                  </div>
                  <span className="text-muted-ink">{i.qty} × {rupees(i.unitPrice)}</span>
                  <span className="w-20 text-right font-medium">{rupees(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-dashed border-border pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{rupees(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-ink"><dt>Discount {order.couponCode && `(${order.couponCode})`}</dt><dd>− {rupees(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Shipping · {order.shippingMethod.toLowerCase()}</dt><dd>{rupees(order.shippingFee)}</dd></div>
              {order.giftWrapFee > 0 && <div className="flex justify-between"><dt>Gift wrap</dt><dd>{rupees(order.giftWrapFee)}</dd></div>}
              {order.codFee > 0 && <div className="flex justify-between"><dt>COD fee</dt><dd>{rupees(order.codFee)}</dd></div>}
              <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{rupees(order.total)}</dd></div>
            </dl>
          </Panel>
        </div>
        <div className="space-y-5">
          <Panel title="Customer">
            <p className="font-medium">{order.user.name}</p>
            <p className="text-sm text-muted-ink">+91 {order.user.phone}{order.user.email && ` · ${order.user.email}`}</p>
            <p className="mt-1 text-xs text-muted-ink">{previous ? `${previous} previous order${previous > 1 ? "s" : ""}` : "First order 🎉"}</p>
            {a && (
              <div className="mt-3 rounded-2xl bg-canvas p-3 text-sm">
                <p className="font-medium">{a.name} · {a.phone}</p>
                <p>{a.line1}{a.line2 && `, ${a.line2}`}{a.landmark && `, near ${a.landmark}`}</p>
                <p>{a.city}, {a.state} {a.pincode}</p>
              </div>
            )}
            {order.isGift && (
              <p className="mt-3 flex gap-2 rounded-2xl bg-surface-muted p-3 text-sm">
                <Gift className="mt-0.5 size-4 text-ink" aria-hidden /> Gift{order.giftMessage && `: “${order.giftMessage}”`}
              </p>
            )}
            {order.returnReason && <p className="mt-3 rounded-2xl bg-destructive/5 p-3 text-sm">Return reason: {order.returnReason}</p>}
          </Panel>
          <Panel title="Timeline">
            <StatusTimeline status={order.status} history={order.history} />
            {order.estimatedDelivery && <p className="mt-4 text-xs text-muted-ink">Promised by {formatDay(order.estimatedDelivery)}</p>}
            {order.paymentRef && <p className="mt-1 font-mono text-xs text-muted-ink">Payment ref: {order.paymentRef}</p>}
          </Panel>
        </div>
      </div>
    </>
  );
}
