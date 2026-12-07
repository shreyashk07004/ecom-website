import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/db";
import { formatDate, rupees } from "@/lib/format";

export const metadata: Metadata = { title: "Customers" };

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const users = await db.user.findMany({
    where: { role: "CUSTOMER", ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }] } : {}) },
    include: { orders: { select: { total: true, createdAt: true, status: true } } },
    orderBy: { createdAt: "desc" },
  });
  const rows = users
    .map((u) => {
      const valid = u.orders.filter((o) => o.status !== "CANCELLED");
      return { ...u, count: valid.length, spent: valid.reduce((s, o) => s + o.total, 0), last: valid.map((o) => o.createdAt).sort((a, b) => b.getTime() - a.getTime())[0] };
    })
    .sort((a, b) => b.spent - a.spent);
  return (
    <>
      <AdminPageHeader title="Customers" description={`${rows.length} customers, sorted by lifetime value`} />
      <form className="mb-4" action="/admin/customers">
        <label htmlFor="c-q" className="sr-only">Search customers</label>
        <Input id="c-q" name="q" defaultValue={q} placeholder="Search name or phone" className="max-w-xs" />
      </form>
      <div className="overflow-x-auto rounded-lg bg-white ring-1 ring-border">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-border bg-canvas/60 text-left text-xs text-muted-ink uppercase">
            <tr><th className="p-3">Customer</th><th className="p-3">Phone</th><th className="p-3">Orders</th><th className="p-3">Spent</th><th className="p-3">Last order</th><th className="p-3">Joined</th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((u) => (
              <tr key={u.id} className="hover:bg-canvas/40">
                <td className="p-3"><Link href={`/admin/customers/${u.id}`} className="font-medium text-ink hover:underline">{u.name}</Link>{u.count >= 3 && <span className="ml-2 rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-semibold text-muted-ink">LOYAL</span>}</td>
                <td className="p-3">+91 {u.phone}</td>
                <td className="p-3">{u.count}</td>
                <td className="p-3 font-medium">{rupees(u.spent)}</td>
                <td className="p-3 text-muted-ink">{u.last ? formatDate(u.last) : "–"}</td>
                <td className="p-3 text-muted-ink">{formatDate(u.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
