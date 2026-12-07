"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { setProductsActive } from "@/lib/actions/admin";
import { rupees } from "@/lib/format";
import { cn } from "@/lib/utils";

type Row = { id: string; name: string; slug: string; image: string; category: string; minPrice: number; stock: number; variants: number; isActive: boolean; rating: number; reviews: number };

export function ProductsTable({ rows, categories }: { rows: Row[]; categories: string[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const [pending, start] = useTransition();
  const shown = useMemo(() => rows.filter((r) => (!cat || r.category === cat) && (!q || r.name.toLowerCase().includes(q.toLowerCase()))), [rows, q, cat]);

  const bulk = (active: boolean) =>
    start(async () => {
      const r = await setProductsActive(sel, active);
      if (r.ok) {
        toast.success(`${sel.length} product(s) ${active ? "activated" : "hidden"}`);
        setSel([]);
        router.refresh();
      } else toast.error(r.error);
    });

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        <label htmlFor="p-search" className="sr-only">Search products</label>
        <Input id="p-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="max-w-xs" />
        <label htmlFor="p-cat" className="sr-only">Category</label>
        <select id="p-cat" value={cat} onChange={(e) => setCat(e.target.value)} className="h-11 rounded-xl border border-input bg-white px-3 text-sm">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        {sel.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm">{sel.length} selected</span>
            <Button size="sm" variant="outline" disabled={pending} onClick={() => bulk(true)}>Activate</Button>
            <Button size="sm" variant="outline" disabled={pending} onClick={() => bulk(false)}>Hide</Button>
          </div>
        )}
      </div>
      <div className="overflow-x-auto rounded-lg bg-white ring-1 ring-border">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-border bg-canvas/60 text-left text-xs text-muted-ink uppercase">
            <tr>
              <th className="w-10 p-3"><input type="checkbox" aria-label="Select all" className="size-4 accent-black" checked={shown.length > 0 && shown.every((r) => sel.includes(r.id))} onChange={(e) => setSel(e.target.checked ? shown.map((r) => r.id) : [])} /></th>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">From</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Rating</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shown.map((r) => (
              <tr key={r.id} className={cn("hover:bg-canvas/40", !r.isActive && "opacity-60")}>
                <td className="p-3"><input type="checkbox" aria-label={`Select ${r.name}`} className="size-4 accent-black" checked={sel.includes(r.id)} onChange={() => setSel((s) => (s.includes(r.id) ? s.filter((x) => x !== r.id) : [...s, r.id]))} /></td>
                <td className="p-3">
                  <Link href={`/admin/products/${r.id}`} className="flex items-center gap-3 font-medium hover:text-muted-ink">
                    <Image src={r.image} alt="" width={40} height={40} className="size-10 rounded-lg bg-canvas" />
                    <span>{r.name}<span className="block text-xs font-normal text-muted-ink">{r.variants} sizes</span></span>
                  </Link>
                </td>
                <td className="p-3 text-muted-ink">{r.category}</td>
                <td className="p-3">{rupees(r.minPrice)}</td>
                <td className={cn("p-3 font-medium", r.stock === 0 && "text-destructive", r.stock > 0 && r.stock <= 10 && "text-muted-ink")}>{r.stock}</td>
                <td className="p-3">{r.reviews ? `★ ${r.rating.toFixed(1)} (${r.reviews})` : "–"}</td>
                <td className="p-3"><span className={cn("rounded-full px-2.5 py-0.5 text-xs", r.isActive ? "bg-surface-muted text-ink" : "bg-surface-muted text-ink")}>{r.isActive ? "Active" : "Hidden"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
