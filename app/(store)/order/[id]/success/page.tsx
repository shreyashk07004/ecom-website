import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarCheck, Package } from "lucide-react";
import { WhatsAppIcon } from "@/components/site/whatsapp-fab";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDay, rupees } from "@/lib/format";

export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

export default async function SuccessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/order/${id}/success`);
  const order = await db.order.findFirst({ where: { id, userId: user.id }, include: { items: true } });
  if (!order) notFound();

  const summary = [
    `🛍️ My Kesar & Co. order ${order.orderNumber} is confirmed!`,
    ...order.items.map((i) => `• ${i.nameSnapshot} (${i.variantLabel}) × ${i.qty}`),
    `Total: ${rupees(order.total)}${order.paymentMethod === "COD" ? " (Cash on Delivery)" : " (Paid)"}`,
    order.estimatedDelivery ? `Arriving by ${formatDay(order.estimatedDelivery)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const awaitingPayment = order.paymentMethod !== "COD" && order.paymentStatus !== "PAID";

  return (
    <div className="container-page flex flex-col items-center py-12 text-center">
      <svg viewBox="0 0 120 120" className="size-28 animate-pop" aria-hidden>
        <circle cx="60" cy="60" r="56" fill="#533AFD" />
                <path d="M36 62 L53 78 L86 44" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" className="animate-draw" />
      </svg>
      <h1 className="mt-6 display-lg">{awaitingPayment ? "Order saved" : "Thank you, your order is placed!"}</h1>
      <p className="mt-2 text-muted-ink">
        {awaitingPayment ? "We're waiting for your payment to confirm this order." : `We've sent the details to ${user.phone.slice(0, 5)} ${user.phone.slice(5)}. Our kitchen has started on it!`}
      </p>

      <div className="mt-8 grid w-full max-w-lg gap-3 rounded-lg bg-white p-6 text-left ring-1 ring-border sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <Package className="mt-0.5 size-5 text-ink" aria-hidden />
          <div>
            <p className="text-xs text-muted-ink uppercase">Order number</p>
            <p className="font-mono text-lg font-semibold">{order.orderNumber}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <CalendarCheck className="mt-0.5 size-5 text-ink" aria-hidden />
          <div>
            <p className="text-xs text-muted-ink uppercase">Estimated delivery</p>
            <p className="text-lg font-semibold">{order.estimatedDelivery ? formatDay(order.estimatedDelivery) : "Within a week"}</p>
          </div>
        </div>
        <div className="border-t border-border pt-3 text-sm sm:col-span-2">
          {order.items.length} item{order.items.length > 1 ? "s" : ""} · <strong>{rupees(order.total)}</strong> · {order.paymentMethod === "COD" ? "Cash on Delivery" : order.paymentStatus === "PAID" ? `Paid via ${order.paymentMethod}` : "Payment pending"}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {awaitingPayment ? (
          <Link href={`/pay/${order.id}`} className={buttonVariants({ size: "lg" })}>
            Complete payment
          </Link>
        ) : (
          <a href={`https://wa.me/?text=${encodeURIComponent(summary)}`} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: "lg", className: "bg-[#25D366] text-white hover:bg-[#1ebe5a]" })}>
            <WhatsAppIcon className="size-5" /> Share on WhatsApp
          </a>
        )}
        <Link href={`/account/orders/${order.id}`} className={buttonVariants({ size: "lg", variant: "outline" })}>
          Track order
        </Link>
        <Link href="/shop" className={buttonVariants({ size: "lg", variant: "ghost" })}>
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
