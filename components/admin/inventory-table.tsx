"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Download, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveInventory } from "@/lib/actions/admin";
import { percentOff } from "@/lib/format";
import { cn } from "@/lib/utils";

type Row = { id: string; productId: string; product: string; category: string; label: string; sku: string; price: number; mrp: number; stockQty: number };
type Edit = { price: string; mrp: string; stockQty: string };

export function InventoryTable({ rows, initialFilter }: { rows: Row[]; initialFilter: string }) {
  const router = useRouter();
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [filter, setFilter] = useState(initialFilter);
  const [q, setQ] = useState("");
  const [pending, start] = useTransition();

  const val = (r: Row): Edit => edits[r.id] ?? { price: String(r.price), mrp: String(r.mrp), stockQty: String(r.stockQty) };
  const dirty = Object.keys(edits).filter((id) => {
    const r = rows.find((x) => x.id === id)!;
    const e = edits[id];
    return Number(e.price) !== r.price || Number(e.mrp) !== r.mrp || Number(e.stockQty) !== r.stockQty;
  });
  const shown = useMemo(
    () =>
      rows.filter((r) => {
        const s = Number(val(r).stockQty);
        if (filter === "low" && !(s > 0 && s <= 10)) return false;
        if (filter === "out" && s !== 0) return false;
        return !q || `${r.product} ${r.sku}`.toLowerCase().includes(q.toLowerCase());
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, filter, q],
  );
  const change = (r: Row, k: keyof Edit, v: string) => setEdits((e) => ({ ...e, [r.id]: { ...val(r), [k]: v.replace(/\D/g, "") } }));

  const save = () =>
    start(async () => {
      const payload = dirty.map((id) => ({ id, ...edits[id] }));
      const r = await saveInventory(payload);
      if (r.ok) {
        toast.success(`Saved ${payload.length} change${payload.length > 1 ? "s" : ""}. The store is updated.`);
        setEdits({});
        router.refresh();
      } else toast.error(r.error);
    });

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[
          ["all", "All"],
          ["low", "Low (≤10)"],
          ["out", "Out of stock"],
        ].map(([k, l]) => (
          <button key={k} type="button" onClick={() => setFilter(k)} className={cn("rounded-full px-3.5 py-1.5 text-sm ring-1 ring-border", filter === k ? "bg-ink text-white ring-ink" : "bg-white")}>{l}</button>
        ))}
        <label htmlFor="inv-q" className="sr-only">Search</label>
        <Input id="inv-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search product or SKU" className="h-9 max-w-56" />
        <div className="ml-auto flex gap-2">
          <a href="/api/admin/export/inventory" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm ring-1 ring-border hover:bg-canvas"><Download className="size-4" /> Export CSV</a>
          <Button onClick={save} disabled={!dirty.length || pending}><Save aria-hidden /> Save all{dirty.length ? ` (${dirty.length})` : ""}</Button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-lg bg-white ring-1 ring-border">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-border bg-canvas/60 text-left text-xs text-muted-ink uppercase">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">SKU</th>
              <th className="w-28 p-3">Price ₹</th>
              <th className="w-28 p-3">MRP ₹</th>
              <th className="p-3">Off</th>
              <th className="w-28 p-3">Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shown.map((r) => {
              const v = val(r);
              const isDirty = dirty.includes(r.id);
              const stock = Number(v.stockQty);
              const invalid = Number(v.price) > Number(v.mrp) || !Number(v.price);
              return (
                <tr key={r.id} className={cn(isDirty && "bg-surface-muted")}>
                  <td className="p-3">
                    <Link href={`/admin/products/${r.productId}`} className="font-medium hover:text-muted-ink">{r.product}</Link>
                    <span className="block text-xs text-muted-ink">{r.label} · {r.category}</span>
                  </td>
                  <td className="p-3 font-mono text-xs">{r.sku}</td>
                  <td className="p-2"><Input aria-label={`Price for ${r.product} ${r.label}`} value={v.price} onChange={(e) => change(r, "price", e.target.value)} inputMode="numeric" className={cn("h-9", invalid && "border-destructive")} /></td>
                  <td className="p-2"><Input aria-label={`MRP for ${r.product} ${r.label}`} value={v.mrp} onChange={(e) => change(r, "mrp", e.target.value)} inputMode="numeric" className="h-9" /></td>
                  <td className="p-3 text-xs text-ink">{percentOff(Number(v.price), Number(v.mrp)) > 0 ? `${percentOff(Number(v.price), Number(v.mrp))}%` : "–"}</td>
                  <td className="p-2"><Input aria-label={`Stock for ${r.product} ${r.label}`} value={v.stockQty} onChange={(e) => change(r, "stockQty", e.target.value)} inputMode="numeric" className={cn("h-9", stock === 0 && "border-destructive text-destructive", stock > 0 && stock <= 10 && "border-ink")} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {dirty.length > 0 && (
        <div className="fixed inset-x-4 bottom-20 z-30 flex items-center justify-between rounded-2xl bg-ink p-3 pl-5 text-sm text-white shadow-xl lg:inset-x-auto lg:right-8 lg:bottom-6 lg:w-96">
          {dirty.length} unsaved change{dirty.length > 1 ? "s" : ""}
          <div className="flex gap-2">
            <button type="button" className="text-xs underline" onClick={() => setEdits({})}>Discard</button>
            <Button size="sm" variant="outline" onClick={save} disabled={pending}>Save all</Button>
          </div>
        </div>
      )}
    </>
  );
}
