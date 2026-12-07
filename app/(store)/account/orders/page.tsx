import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PackageOpen } from "lucide-react";
import { StatusBadge } from "@/components/account/status-timeline";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, rupees } from "@/lib/format";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage() {
  const u = await requireUser("/account/orders");
  const orders = await db.order.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, include: { items: true } });
  if (!orders.length)
    return (
      <div className="flex flex-col items-center rounded-lg bg-white px-6 py-16 text-center ring-1 ring-border">
        <PackageOpen className="size-12 text-ink" aria-hidden />
        <h2 className="mt-4 display-md">No orders yet</h2>
        <p className="mt-2 text-muted-ink">When you place an order, you can track it here.</p>
        <Link href="/shop" className={buttonVariants({ className: "mt-6" })}>Start shopping</Link>
      </div>
    );
  return (
    <ul className="space-y-4">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/account/orders/${o.id}`} className="block rounded-lg bg-white p-5 ring-1 ring-border transition hover:ring-ink">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono font-semibold">{o.orderNumber}</p>
                <p className="text-xs text-muted-ink">Placed {formatDate(o.createdAt)} · {o.paymentMethod === "COD" ? "Cash on Delivery" : o.paymentMethod}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={o.status} />
                <span className="font-semibold">{rupees(o.total)}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              {o.items.slice(0, 5).map((i) => (
                <Image key={i.id} src={i.image || "/products/placeholder.svg"} alt={i.nameSnapshot} width={48} height={48} className="size-12 rounded-xl bg-canvas" />
              ))}
              {o.items.length > 5 && <span className="text-sm text-muted-ink">+{o.items.length - 5}</span>}
              <span className="ml-auto text-sm text-ink">View details →</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
