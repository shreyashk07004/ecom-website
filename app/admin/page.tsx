import Link from "next/link";
import { AlertTriangle, IndianRupee, Package, ShoppingCart, TrendingUp } from "lucide-react";
import { StatusBadge } from "@/components/account/status-timeline";
import { CategoryDonut, RevenueChart, TopProductsChart } from "@/components/admin/charts";
import { AdminPageHeader, Panel } from "@/components/admin/page-header";
import { db } from "@/lib/db";
import { formatDateTime, rupees } from "@/lib/format";
import { revenueWhere, salesReport, startOfIstDay } from "@/lib/reports";

export default async function AdminDashboard() {
  const from = startOfIstDay(29);
  const now = new Date();
  const [report, today, pending, lowStock, recent, customers] = await Promise.all([
    salesReport(from, now),
    db.order.aggregate({ where: { ...revenueWhere, createdAt: { gte: startOfIstDay(0) } }, _sum: { total: true }, _count: true }),
    db.order.count({ where: { status: { in: ["PLACED", "CONFIRMED", "PACKED"] } } }),
    db.productVariant.findMany({ where: { stockQty: { lte: 5 }, product: { isActive: true } }, include: { product: true }, orderBy: { stockQty: "asc" }, take: 8 }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { user: true } }),
    db.user.count({ where: { role: "CUSTOMER" } }),
  ]);
  const kpis = [
    { label: "Today's sales", value: rupees(today._sum.total ?? 0), sub: `${today._count} orders`, icon: IndianRupee },
    { label: "Last 30 days", value: rupees(report.revenue), sub: `${report.orders} orders`, icon: TrendingUp },
    { label: "Avg. order value", value: rupees(report.aov), sub: `${customers} customers`, icon: ShoppingCart },
    { label: "To fulfil", value: String(pending), sub: "placed / confirmed / packed", icon: Package, href: "/admin/orders?status=open" },
  ];
  return (
    <>
      <AdminPageHeader title="Dashboard" description="How the shop is doing at a glance." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => {
          const body = (
            <>
              <k.icon className="size-5 text-ink" aria-hidden />
              <p className="mt-3 text-xs text-muted-ink uppercase">{k.label}</p>
              <p className="text-xl font-semibold sm:text-2xl">{k.value}</p>
              <p className="text-xs text-muted-ink">{k.sub}</p>
            </>
          );
          return k.href ? (
            <Link key={k.label} href={k.href} className="rounded-lg bg-white p-5 ring-1 ring-border hover:ring-ink">{body}</Link>
          ) : (
            <div key={k.label} className="rounded-lg bg-white p-5 ring-1 ring-border">{body}</div>
          );
        })}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Revenue, last 30 days">
          <RevenueChart data={report.byDay} />
        </Panel>
        <Panel title="Sales by category">
          <CategoryDonut data={report.byCategory} />
        </Panel>
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Panel title="Top 5 products" className="xl:col-span-1">
          <TopProductsChart data={report.byProduct.slice(0, 5)} />
        </Panel>
        <Panel title="Low stock" action={<Link href="/admin/inventory?filter=low" className="text-sm text-ink hover:underline">Restock →</Link>}>
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted-ink">All stocked up 🎉</p>
          ) : (
            <ul className="space-y-2">
              {lowStock.map((v) => (
                <li key={v.id} className="flex items-center gap-2 text-sm">
                  <AlertTriangle className={v.stockQty === 0 ? "size-4 text-destructive" : "size-4 text-muted-ink"} aria-hidden />
                  <span className="flex-1 truncate">{v.product.name} <span className="text-muted-ink">{v.label}</span></span>
                  <span className={v.stockQty === 0 ? "font-semibold text-destructive" : "font-semibold"}>{v.stockQty === 0 ? "Out" : v.stockQty}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Recent orders" action={<Link href="/admin/orders" className="text-sm text-ink hover:underline">All →</Link>}>
          <ul className="divide-y divide-border">
            {recent.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-2 py-2 text-sm hover:text-muted-ink">
                  <span className="flex-1">
                    <span className="font-mono font-medium">{o.orderNumber}</span>
                    <span className="block text-xs text-muted-ink">{o.user.name} · {formatDateTime(o.createdAt)}</span>
                  </span>
                  <span className="text-right">
                    <StatusBadge status={o.status} />
                    <span className="block text-xs font-medium">{rupees(o.total)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
