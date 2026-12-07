import type { Metadata } from "next";
import { PrintBar } from "@/components/print/print-bar";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { ordersForPrint, parseIds } from "@/lib/print-data";

export const metadata: Metadata = { title: "Pick list", robots: { index: false } };

/** Consolidated pick list: total quantity of each SKU across the selected orders (hampers expanded). */
export default async function PickList({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const orders = await ordersForPrint(parseIds(await searchParams));
  const map = new Map<string, { sku: string; name: string; label: string; qty: number; orders: Set<string> }>();
  const add = (sku: string, name: string, label: string, qty: number, on: string) => {
    const e = map.get(sku) ?? { sku, name, label, qty: 0, orders: new Set<string>() };
    e.qty += qty;
    e.orders.add(on);
    map.set(sku, e);
  };
  let hampers = 0;
  for (const o of orders)
    for (const i of o.items) {
      if (i.variant) add(i.variant.sku, i.nameSnapshot, i.variantLabel, i.qty, o.orderNumber);
      else if (i.hamper) {
        hampers += i.qty;
        for (const h of i.hamper.items) add(h.variant.sku, h.variant.product.name, h.variant.label, h.quantity * i.qty, o.orderNumber);
      }
    }
  const rows = [...map.values()].sort((a, b) => a.sku.localeCompare(b.sku));
  return (
    <>
      <PrintBar title="Pick list" back="/admin/packing" />
      <article className="mx-auto max-w-3xl p-8 text-sm">
        <h1 className=" text-2xl">Pick list</h1>
        <p className="text-muted-ink">{orders.length} orders · {rows.length} SKUs · {hampers} hamper boxes · generated {formatDateTime(new Date())}</p>
        <table className="mt-4 w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-ink text-left text-xs uppercase">
              <th className="w-8 py-2">✓</th>
              <th className="py-2">SKU</th>
              <th className="py-2">Product</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2">Orders</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.sku} className="border-b border-border">
                <td className="py-2"><span className="inline-block size-4 border border-ink" /></td>
                <td className="py-2 font-mono text-xs">{r.sku}</td>
                <td className="py-2">{r.name} <span className="text-muted-ink">({r.label})</span></td>
                <td className="py-2 text-right text-base font-bold">{r.qty}</td>
                <td className="py-2 text-xs text-muted-ink">{[...r.orders].join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6 text-xs text-muted-ink">Picked by: ____________________ &nbsp;&nbsp; Checked by: ____________________</p>
      </article>
    </>
  );
}
