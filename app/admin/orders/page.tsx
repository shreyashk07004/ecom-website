import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { AdminPageHeader } from "@/components/admin/page-header";
import { OrdersTable } from "@/components/admin/orders-table";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/db";
import { parseJson } from "@/lib/format";
import { ORDER_STATUSES, PAYMENT_METHODS, STATUS_LABEL, type AddressSnapshot } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders" };

type SP = Record<string, string | undefined>;

export default async function AdminOrders({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const where: Prisma.OrderWhereInput = {};
  if (sp.status === "open") where.status = { in: ["PLACED", "CONFIRMED", "PACKED"] };
  else if (sp.status && (ORDER_STATUSES as readonly string[]).includes(sp.status)) where.status = sp.status;
  if (sp.payment && (PAYMENT_METHODS as readonly string[]).includes(sp.payment)) where.paymentMethod = sp.payment;
  if (sp.q) where.OR = [{ orderNumber: { contains: sp.q.toUpperCase() } }, { user: { name: { contains: sp.q, mode: "insensitive" } } }, { user: { phone: { contains: sp.q } } }];
  const [orders, counts] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, include: { user: true, _count: { select: { items: true } } }, take: 200 }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const href = (patch: SP) => {
    const p = new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/admin/orders${p.size ? `?${p}` : ""}`;
  };
  const tabs: [string | undefined, string, number][] = [
    [undefined, "All", counts.reduce((s, c) => s + c._count, 0)],
    ["open", "To fulfil", countOf("PLACED") + countOf("CONFIRMED") + countOf("PACKED")],
    ...ORDER_STATUSES.map((s) => [s, STATUS_LABEL[s], countOf(s)] as [string, string, number]),
  ];
  const rows = orders.map((o) => {
    const a = parseJson<AddressSnapshot | null>(o.addressSnapshot, null);
    return { id: o.id, orderNumber: o.orderNumber, createdAt: o.createdAt.toISOString(), customer: o.user.name, phone: o.user.phone, city: a?.city ?? "", items: o._count.items, total: o.total, status: o.status, paymentMethod: o.paymentMethod, paymentStatus: o.paymentStatus, shippingMethod: o.shippingMethod };
  });
  return (
    <>
      <AdminPageHeader title="Orders" description="Select orders to update in bulk or print packing slips, labels and pick lists." />
      <nav aria-label="Order status filter" className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {tabs.map(([s, label, n]) => (
          <Link key={label} href={href({ status: s })} className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-sm ring-1 ring-border", sp.status === s ? "bg-ink text-white ring-ink" : "bg-white hover:bg-canvas")}>
            {label} <span className="opacity-60">{n}</span>
          </Link>
        ))}
      </nav>
      <form className="mb-4 flex flex-wrap gap-2" action="/admin/orders">
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <label htmlFor="order-q" className="sr-only">Search orders</label>
        <Input id="order-q" name="q" defaultValue={sp.q} placeholder="Order #, name or phone" className="max-w-xs" />
        <label htmlFor="order-pay" className="sr-only">Payment method</label>
        <select id="order-pay" name="payment" defaultValue={sp.payment ?? ""} className="h-11 rounded-xl border border-input bg-white px-3 text-sm">
          <option value="">All payments</option>
          {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <button type="submit" className="h-11 rounded-full bg-ink px-5 text-sm text-white">Filter</button>
      </form>
      <OrdersTable rows={rows} />
    </>
  );
}
