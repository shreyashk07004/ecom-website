import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/account/status-timeline";
import { AdminPageHeader, Panel } from "@/components/admin/page-header";
import { WhatsAppIcon } from "@/components/site/whatsapp-fab";
import { db } from "@/lib/db";
import { formatDate, rupees } from "@/lib/format";

export const metadata = { title: "Customer" };

export default async function Customer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await db.user.findUnique({ where: { id }, include: { orders: { orderBy: { createdAt: "desc" }, include: { _count: { select: { items: true } } } }, addresses: true, reviews: { include: { product: true } } } });
  if (!u) notFound();
  const spent = u.orders.filter((o) => o.status !== "CANCELLED").reduce((s, o) => s + o.total, 0);
  return (
    <>
      <Link href="/admin/customers" className="text-sm text-ink hover:underline">← Customers</Link>
      <AdminPageHeader title={u.name} description={`+91 ${u.phone}${u.email ? ` · ${u.email}` : ""} · customer since ${formatDate(u.createdAt)}`}>
        <a href={`https://wa.me/91${u.phone}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#25D366] px-4 text-sm font-medium text-white"><WhatsAppIcon className="size-4" /> WhatsApp</a>
      </AdminPageHeader>
      <div className="mb-5 grid grid-cols-3 gap-3">
        {[["Orders", u.orders.length], ["Lifetime value", rupees(spent)], ["Reviews", u.reviews.length]].map(([l, v]) => (
          <div key={l} className="rounded-lg bg-white p-4 ring-1 ring-border"><p className="text-xs text-muted-ink uppercase">{l}</p><p className="text-xl font-semibold">{v}</p></div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Panel title="Orders">
          <ul className="divide-y divide-border">
            {u.orders.map((o) => (
              <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-2 py-2.5 text-sm hover:text-muted-ink"><span><span className="font-mono font-medium">{o.orderNumber}</span><span className="block text-xs text-muted-ink">{formatDate(o.createdAt)} · {o._count.items} items</span></span><span className="flex items-center gap-3"><StatusBadge status={o.status} /><span className="w-16 text-right font-medium">{rupees(o.total)}</span></span></Link></li>
            ))}
            {!u.orders.length && <li className="py-3 text-sm text-muted-ink">No orders yet.</li>}
          </ul>
        </Panel>
        <Panel title="Addresses">
          <ul className="space-y-3 text-sm">
            {u.addresses.map((a) => <li key={a.id} className="rounded-2xl bg-canvas p-3">{a.name}<br /><span className="text-muted-ink">{a.line1}, {a.city}, {a.state} {a.pincode}</span></li>)}
            {!u.addresses.length && <li className="text-muted-ink">No saved addresses.</li>}
          </ul>
        </Panel>
      </div>
    </>
  );
}
