import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { RevenueChart } from "@/components/admin/charts";
import { AdminPageHeader, Panel } from "@/components/admin/page-header";
import { rupees } from "@/lib/format";
import { salesReport, startOfIstDay } from "@/lib/reports";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Reports" };

const RANGES = [7, 30, 90];

export default async function Reports({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const sp = await searchParams;
  const days = RANGES.includes(Number(sp.days)) ? Number(sp.days) : 30;
  const r = await salesReport(startOfIstDay(days - 1), new Date());
  const csv = (by: string) => (
    <a href={`/api/admin/export/report?by=${by}&days=${days}`} className="inline-flex items-center gap-1 text-sm text-ink hover:underline"><Download className="size-4" /> CSV</a>
  );
  return (
    <>
      <AdminPageHeader title="Sales reports" description="Paid and COD orders, excluding cancelled and returned.">
        {RANGES.map((d) => (
          <Link key={d} href={`/admin/reports?days=${d}`} className={cn("rounded-full px-3.5 py-1.5 text-sm ring-1 ring-border", d === days ? "bg-ink text-white ring-ink" : "bg-white")}>Last {d} days</Link>
        ))}
      </AdminPageHeader>
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Revenue", rupees(r.revenue)], ["Orders", r.orders], ["Avg. order", rupees(r.aov)], ["Discounts given", rupees(r.discounts)]].map(([l, v]) => (
          <div key={l} className="rounded-lg bg-white p-5 ring-1 ring-border"><p className="text-xs text-muted-ink uppercase">{l}</p><p className="text-2xl font-semibold">{v}</p></div>
        ))}
      </div>
      <Panel title="By day" action={csv("day")}>
        <RevenueChart data={r.byDay} />
      </Panel>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Panel title="By category" action={csv("category")}>
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-ink uppercase"><tr><th className="py-2">Category</th><th className="py-2 text-right">Units</th><th className="py-2 text-right">Revenue</th></tr></thead>
            <tbody className="divide-y divide-border">{r.byCategory.map((c) => <tr key={c.name}><td className="py-2">{c.name}</td><td className="py-2 text-right">{c.units}</td><td className="py-2 text-right font-medium">{rupees(c.revenue)}</td></tr>)}</tbody>
          </table>
        </Panel>
        <Panel title="By product" action={csv("product")}>
          <div className="max-h-96 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white text-left text-xs text-muted-ink uppercase"><tr><th className="py-2">Product</th><th className="py-2 text-right">Units</th><th className="py-2 text-right">Revenue</th></tr></thead>
              <tbody className="divide-y divide-border">{r.byProduct.map((p) => <tr key={p.name}><td className="py-2">{p.name}</td><td className="py-2 text-right">{p.units}</td><td className="py-2 text-right font-medium">{rupees(p.revenue)}</td></tr>)}</tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  );
}
