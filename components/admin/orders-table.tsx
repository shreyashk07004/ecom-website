"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FileText, Printer, Tag as TagIcon } from "lucide-react";
import { toast } from "sonner";
import { PaymentBadge, StatusBadge } from "@/components/account/status-timeline";
import { Button } from "@/components/ui/button";
import { bulkAdvance } from "@/lib/actions/admin";
import { formatDateTime, rupees } from "@/lib/format";
import { STATUS_LABEL, type OrderStatus } from "@/lib/types";

type Row = { id: string; orderNumber: string; createdAt: string; customer: string; phone: string; city: string; items: number; total: number; status: string; paymentMethod: string; paymentStatus: string; shippingMethod: string };

export function OrdersTable({ rows, showBulkStatus = true }: { rows: Row[]; showBulkStatus?: boolean }) {
  const router = useRouter();
  const [sel, setSel] = useState<string[]>([]);
  const [pending, start] = useTransition();
  const all = rows.length > 0 && sel.length === rows.length;
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const ids = sel.join(",");

  const bulk = (status: OrderStatus) =>
    start(async () => {
      const r = await bulkAdvance(sel, status);
      if (r.ok && r.data) {
        toast.success(`${r.data.done} order(s) marked ${STATUS_LABEL[status]}${r.data.failed ? `, ${r.data.failed} skipped` : ""}`);
        setSel([]);
        router.refresh();
      } else if (!r.ok) toast.error(r.error);
    });

  return (
    <div>
      {sel.length > 0 && (
        <div className="sticky top-16 z-20 mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-ink p-3 text-sm text-white lg:top-2">
          <span className="mr-2">{sel.length} selected</span>
          {showBulkStatus && (
            <>
              <Button size="sm" variant="outline" disabled={pending} onClick={() => bulk("CONFIRMED")}>Confirm</Button>
              <Button size="sm" variant="outline" disabled={pending} onClick={() => bulk("PACKED")}>Mark packed</Button>
            </>
          )}
          <a href={`/admin-print/packing?ids=${ids}`} target="_blank" rel="noopener" className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/15 px-3 hover:bg-white/25"><FileText className="size-4" /> Packing slips</a>
          <a href={`/admin-print/labels?ids=${ids}`} target="_blank" rel="noopener" className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/15 px-3 hover:bg-white/25"><TagIcon className="size-4" /> Labels</a>
          <a href={`/admin-print/picklist?ids=${ids}`} target="_blank" rel="noopener" className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/15 px-3 hover:bg-white/25"><Printer className="size-4" /> Pick list</a>
          <button type="button" className="ml-auto text-xs underline" onClick={() => setSel([])}>Clear</button>
        </div>
      )}
      <div className="overflow-x-auto rounded-lg bg-white ring-1 ring-border">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-border bg-canvas/60 text-left text-xs text-muted-ink uppercase">
            <tr>
              <th className="w-10 p-3"><input type="checkbox" aria-label="Select all orders" className="size-4 accent-black" checked={all} onChange={() => setSel(all ? [] : rows.map((r) => r.id))} /></th>
              <th className="p-3">Order</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Items</th>
              <th className="p-3">Total</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 && (
              <tr><td colSpan={7} className="p-10 text-center text-muted-ink">No orders match these filters.</td></tr>
            )}
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-canvas/40">
                <td className="p-3"><input type="checkbox" aria-label={`Select ${r.orderNumber}`} className="size-4 accent-black" checked={sel.includes(r.id)} onChange={() => toggle(r.id)} /></td>
                <td className="p-3">
                  <Link href={`/admin/orders/${r.id}`} className="font-mono font-semibold text-ink hover:underline">{r.orderNumber}</Link>
                  <span className="block text-xs text-muted-ink">{formatDateTime(r.createdAt)}</span>
                </td>
                <td className="p-3">{r.customer}<span className="block text-xs text-muted-ink">{r.city} · {r.phone}</span></td>
                <td className="p-3">{r.items}{r.shippingMethod === "EXPRESS" && <span className="ml-1.5 rounded bg-surface-muted px-1.5 text-[10px] font-semibold text-muted-ink">EXPRESS</span>}</td>
                <td className="p-3 font-medium">{rupees(r.total)}</td>
                <td className="p-3"><span className="mr-1 text-xs">{r.paymentMethod}</span><PaymentBadge status={r.paymentStatus} /></td>
                <td className="p-3"><StatusBadge status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
