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
import { saveProduct } from "@/lib/actions/admin";
import { slugify } from "@/lib/format";
import { PRODUCT_TAGS, TAG_LABEL } from "@/lib/types";
import { ImageUploader } from "./image-uploader";

type V = { id?: string; label: string; sku: string; price: number | string; mrp: number | string; stockQty: number | string; weightGrams: number | string };
export type ProductForm = {
  name: string; slug: string; shortDescription: string; description: string; ingredients: string; shelfLife: string; storageTips: string;
  categoryId: string; images: string[]; tags: string[]; isFeatured: boolean; isActive: boolean; variants: V[];
};

export function ProductEditor({ id, initial, categories }: { id: string | null; initial: ProductForm; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const [f, setF] = useState<ProductForm>(initial);
  const [slugTouched, setSlugTouched] = useState(!!id);
  const [pending, start] = useTransition();
  const set = <K extends keyof ProductForm>(k: K, v: ProductForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const setVar = (i: number, k: keyof V, v: string) => setF((x) => ({ ...x, variants: x.variants.map((vv, j) => (j === i ? { ...vv, [k]: v } : vv)) }));
  const text = (k: "shortDescription" | "description" | "ingredients" | "shelfLife" | "storageTips", label: string, area = false) => (
    <div className="space-y-1.5">
      <Label htmlFor={`pe-${k}`}>{label}</Label>
      {area ? <Textarea id={`pe-${k}`} value={f[k]} onChange={(e) => set(k, e.target.value)} /> : <Input id={`pe-${k}`} value={f[k]} onChange={(e) => set(k, e.target.value)} />}
    </div>
  );

  return (
    <form
      className="grid gap-5 lg:grid-cols-[1.5fr_1fr]"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveProduct(id, f);
          if (r.ok) {
            toast.success("Product saved");
            if (!id && r.data) router.replace(`/admin/products/${r.data.id}`);
            router.refresh();
          } else toast.error(r.error);
        });
      }}
    >
      <div className="space-y-5">
        <Panel title="Details">
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pe-name">Name</Label>
                <Input id="pe-name" value={f.name} onChange={(e) => { set("name", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pe-slug">URL slug</Label>
                <Input id="pe-slug" value={f.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} required />
              </div>
            </div>
            {text("shortDescription", "Short description (shown on cards)")}
            {text("description", "Full description", true)}
            {text("ingredients", "Ingredients", true)}
            <div className="grid gap-4 sm:grid-cols-2">
              {text("shelfLife", "Shelf life")}
              {text("storageTips", "Storage tips")}
            </div>
          </div>
        </Panel>
        <Panel title="Sizes & pricing" action={<Button type="button" size="sm" variant="outline" onClick={() => set("variants", [...f.variants, { label: "", sku: `${f.slug.toUpperCase().slice(0, 10)}-${f.variants.length + 1}`, price: "", mrp: "", stockQty: 0, weightGrams: "" }])}><Plus aria-hidden /> Add size</Button>}>
          <div className="space-y-3">
            {f.variants.map((v, i) => (
              <div key={v.id ?? i} className="grid grid-cols-2 items-end gap-2 rounded-2xl bg-canvas p-3 sm:grid-cols-[1fr_1.3fr_1fr_1fr_1fr_1fr_auto]">
                {(
                  [
                    ["label", "Size"], ["sku", "SKU"], ["price", "Price ₹"], ["mrp", "MRP ₹"], ["stockQty", "Stock"], ["weightGrams", "Weight g"],
                  ] as const
                ).map(([k, l]) => (
                  <div key={k} className="space-y-1">
                    <Label htmlFor={`v-${i}-${k}`} className="text-xs">{l}</Label>
                    <Input id={`v-${i}-${k}`} value={String(v[k])} onChange={(e) => setVar(i, k, e.target.value)} inputMode={k === "label" || k === "sku" ? undefined : "numeric"} className="h-9" />
                  </div>
                ))}
                <Button type="button" size="icon" variant="ghost" aria-label="Remove size" disabled={f.variants.length === 1} onClick={() => set("variants", f.variants.filter((_, j) => j !== i))}>
                  <Trash2 className="text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <div className="space-y-5">
        <Panel title="Visibility">
          <div className="space-y-3">
            <label className="flex items-center justify-between text-sm">Active (visible in store) <Switch checked={f.isActive} onCheckedChange={(v) => set("isActive", v)} /></label>
            <label className="flex items-center justify-between text-sm">Featured on home page <Switch checked={f.isFeatured} onCheckedChange={(v) => set("isFeatured", v)} /></label>
          </div>
        </Panel>
        <Panel title="Category & tags">
          <Label htmlFor="pe-cat" className="mb-1.5 block">Category</Label>
          <select id="pe-cat" value={f.categoryId} onChange={(e) => set("categoryId", e.target.value)} className="h-11 w-full rounded-xl border border-input bg-white px-3 text-sm">
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <fieldset className="mt-4">
            <legend className="mb-2 text-sm font-medium">Tags</legend>
            <div className="flex flex-wrap gap-2">
              {PRODUCT_TAGS.map((t) => {
                const on = f.tags.includes(t);
                return (
                  <button key={t} type="button" aria-pressed={on} onClick={() => set("tags", on ? f.tags.filter((x) => x !== t) : [...f.tags, t])} className={on ? "rounded-full bg-ink px-3 py-1 text-xs text-white" : "rounded-full bg-white px-3 py-1 text-xs ring-1 ring-border"}>
                    {TAG_LABEL[t] ?? t}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </Panel>
        <Panel title="Images">
          <ImageUploader images={f.images} onChange={(imgs) => set("images", imgs)} />
          <p className="mt-2 text-xs text-muted-ink">PNG, JPG or WebP up to 3 MB. The first image is the main one.</p>
        </Panel>
        <div className="flex gap-2">
          <Button type="submit" size="lg" className="flex-1" disabled={pending}>{pending ? "Saving…" : id ? "Save changes" : "Create product"}</Button>
          {id && <a href={`/product/${f.slug}`} target="_blank" rel="noopener" className="inline-flex h-12 items-center rounded-full px-5 text-sm ring-1 ring-border hover:bg-white">View</a>}
        </div>
      </div>
    </form>
  );
}
