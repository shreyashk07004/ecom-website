"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Panel } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { saveHamper } from "@/lib/actions/admin";
import { rupees, slugify } from "@/lib/format";
import { ImageUploader } from "./image-uploader";

type VarOpt = { id: string; name: string; price: number };
export type HamperForm = { name: string; slug: string; description: string; price: number | string; mrp: number | string; image: string; isActive: boolean; items: { variantId: string; quantity: number }[] };

export function HamperEditor({ id, initial, variants }: { id: string | null; initial: HamperForm; variants: VarOpt[] }) {
  const router = useRouter();
  const [f, setF] = useState(initial);
  const [pending, start] = useTransition();
  const worth = f.items.reduce((s, i) => s + (variants.find((v) => v.id === i.variantId)?.price ?? 0) * i.quantity, 0);
  return (
    <form
      className="grid gap-5 lg:grid-cols-[1.5fr_1fr]"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveHamper(id, f);
          if (r.ok) {
            toast.success("Hamper saved");
            if (!id && r.data) router.replace(`/admin/hampers/${r.data.id}`);
            router.refresh();
          } else toast.error(r.error);
        });
      }}
    >
      <div className="space-y-5">
        <Panel title="Details">
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5"><Label htmlFor="h-name">Name</Label><Input id="h-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value, slug: id ? f.slug : slugify(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label htmlFor="h-slug">Slug</Label><Input id="h-slug" value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value })} /></div>
            </div>
            <div className="space-y-1.5"><Label htmlFor="h-desc">Description</Label><Textarea id="h-desc" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5"><Label htmlFor="h-price">Price ₹</Label><Input id="h-price" inputMode="numeric" value={String(f.price)} onChange={(e) => setF({ ...f, price: e.target.value.replace(/\D/g, "") })} /></div>
              <div className="space-y-1.5"><Label htmlFor="h-mrp">MRP ₹</Label><Input id="h-mrp" inputMode="numeric" value={String(f.mrp)} onChange={(e) => setF({ ...f, mrp: e.target.value.replace(/\D/g, "") })} /></div>
            </div>
          </div>
        </Panel>
        <Panel title="What's inside" action={<Button type="button" size="sm" variant="outline" onClick={() => setF({ ...f, items: [...f.items, { variantId: variants[0].id, quantity: 1 }] })}><Plus aria-hidden /> Add item</Button>}>
          <ul className="space-y-2">
            {f.items.map((it, i) => (
              <li key={i} className="flex gap-2">
                <label htmlFor={`hi-${i}`} className="sr-only">Product</label>
                <select id={`hi-${i}`} value={it.variantId} onChange={(e) => setF({ ...f, items: f.items.map((x, j) => (j === i ? { ...x, variantId: e.target.value } : x)) })} className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-white px-3 text-sm">
                  {variants.map((v) => <option key={v.id} value={v.id}>{v.name} ({rupees(v.price)})</option>)}
                </select>
                <label htmlFor={`hq-${i}`} className="sr-only">Quantity</label>
                <Input id={`hq-${i}`} className="h-10 w-16" inputMode="numeric" value={it.quantity} onChange={(e) => setF({ ...f, items: f.items.map((x, j) => (j === i ? { ...x, quantity: Number(e.target.value.replace(/\D/g, "")) || 1 } : x)) })} />
                <Button type="button" size="icon" variant="ghost" aria-label="Remove item" onClick={() => setF({ ...f, items: f.items.filter((_, j) => j !== i) })}><Trash2 className="text-destructive" /></Button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted-ink">Contents worth {rupees(worth)} if bought separately. Stock is taken from these items when a hamper sells.</p>
        </Panel>
      </div>
      <div className="space-y-5">
        <Panel title="Visibility">
          <label className="flex items-center justify-between text-sm">Active <Switch checked={f.isActive} onCheckedChange={(v) => setF({ ...f, isActive: v })} /></label>
        </Panel>
        <Panel title="Image">
          <ImageUploader images={f.image ? [f.image] : []} max={1} onChange={(imgs) => setF({ ...f, image: imgs[0] ?? "" })} />
        </Panel>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>{pending ? "Saving…" : id ? "Save hamper" : "Create hamper"}</Button>
      </div>
    </form>
  );
}
