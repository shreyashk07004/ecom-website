import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Truck } from "lucide-react";
import { StatusBadge, StatusTimeline } from "@/components/account/status-timeline";
import { db } from "@/lib/db";
import { formatDay, parseJson } from "@/lib/format";
import type { AddressSnapshot } from "@/lib/types";

export const metadata: Metadata = { title: "Track shipment", robots: { index: false } };

/** Mock courier tracking page (stands in for the courier's own site). */
export default async function TrackPage({ params }: { params: Promise<{ tracking: string }> }) {
  const { tracking } = await params;
  const order = await db.order.findFirst({ where: { trackingNumber: tracking }, include: { history: { orderBy: { createdAt: "asc" } } } });
  if (!order) notFound();
  const addr = parseJson<AddressSnapshot | null>(order.addressSnapshot, null);
  return (
    <div className="container-page max-w-2xl py-10">
      <div className="rounded-lg bg-white p-6 ring-1 ring-border sm:p-8">
        <p className="label-caps flex items-center gap-2 text-muted-ink">
          <Truck className="size-4" aria-hidden /> {order.courierName ?? "Courier"} tracking (demo)
        </p>
        <h1 className="mt-2 font-mono display-md">{order.trackingNumber}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-ink">
          <StatusBadge status={order.status} />
          <span>Order {order.orderNumber}</span>
          {addr && (
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden /> To {addr.city}, {addr.state}
            </span>
          )}
        </div>
        {order.estimatedDelivery && order.status !== "DELIVERED" && <p className="mt-3 text-sm">Expected by <strong>{formatDay(order.estimatedDelivery)}</strong></p>}
        <div className="mt-6 border-t border-border pt-6">
          <StatusTimeline status={order.status} history={order.history} />
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-muted-ink">
        Questions about your delivery? <Link href="/contact" className="text-ink underline">Contact us</Link>
      </p>
    </div>
  );
}
