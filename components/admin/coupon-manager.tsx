"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { deleteCoupon, saveCoupon, toggleCoupon } from "@/lib/actions/admin";
import { formatDate, rupees } from "@/lib/format";
import { cn } from "@/lib/utils";

type C = { code: string; description: string; type: string; value: number; minOrder: number; maxDiscount: number | null; validTill: string | null; isActive: boolean; usageLimit: number | null; firstOrderOnly: boolean; used: number };
type F = { code: string; description: string; type: string; value: string; minOrder: string; maxDiscount: string; validTill: string; isActive: boolean; usageLimit: string; firstOrderOnly: boolean };
const EMPTY: F = { code: "", description: "", type: "PERCENT", value: "10", minOrder: "0", maxDiscount: "", validTill: "", isActive: true, usageLimit: "", firstOrderOnly: false };

const describe = (c: C) => (c.type === "PERCENT" ? `${c.value}% off${c.maxDiscount ? ` (max ${rupees(c.maxDiscount)})` : ""}` : c.type === "FLAT" ? `${rupees(c.value)} off` : "Free shipping");

export function CouponManager({ coupons }: { coupons: C[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [f, setF] = useState<F>(EMPTY);
  const now = Date.now();
  const run = (p: Promise<{ ok: boolean; error?: string }>, msg: string) =>
    start(async () => {
      const r = await p;
      if (r.ok) {
        toast.success(msg);
        setEditing(null);
        router.refresh();
      } else toast.error(r.error);
    });
  const open = (c?: C) => {
    setF(c ? { ...c, value: String(c.value), minOrder: String(c.minOrder), maxDiscount: c.maxDiscount ? String(c.maxDiscount) : "", validTill: c.validTill ? c.validTill.slice(0, 10) : "", usageLimit: c.usageLimit ? String(c.usageLimit) : "" } : EMPTY);
    setEditing(c ? c.code : "new");
  };
  const num = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value.replace(/\D/g, "") });

  return (
    <>
      <div className="mb-4 flex justify-end"><Button onClick={() => open()}><Plus aria-hidden /> New coupon</Button></div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {coupons.map((c) => {
          const expired = !!c.validTill && new Date(c.validTill).getTime() < now;
          const exhausted = c.usageLimit != null && c.used >= c.usageLimit;
          return (
            <div key={c.code} className={cn("rounded-lg bg-white p-5 ring-1 ring-border", (!c.isActive || expired) && "opacity-70")}>
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-lg border-2 border-dashed border-ink/40 bg-surface-muted px-2.5 py-1 font-mono font-bold text-ink">{c.code}</span>
                <Switch checked={c.isActive} disabled={pending} onCheckedChange={(v) => run(toggleCoupon(c.code, v), v ? "Coupon enabled" : "Coupon disabled")} aria-label={`Toggle ${c.code}`} />
              </div>
              <p className="mt-3 font-medium">{describe(c)}</p>
              <p className="text-sm text-muted-ink">{c.description}</p>
              <ul className="mt-2 space-y-0.5 text-xs text-muted-ink">
                {c.minOrder > 0 && <li>Min order {rupees(c.minOrder)}</li>}
                {c.firstOrderOnly && <li>First order only</li>}
                <li>Used {c.used}{c.usageLimit ? ` / ${c.usageLimit}` : " times"}{exhausted && " (limit reached)"}</li>
                <li className={expired ? "text-destructive" : ""}>{c.validTill ? `${expired ? "Expired" : "Valid till"} ${formatDate(c.validTill)}` : "No expiry"}</li>
              </ul>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => open(c)}><Pencil aria-hidden /> Edit</Button>
                <Button size="sm" variant="ghost" className="text-destructive" disabled={pending} onClick={() => run(deleteCoupon(c.code), c.used ? "Coupon was used, so it's disabled instead" : "Coupon deleted")}><Trash2 aria-hidden /> Delete</Button>
              </div>
            </div>
          );
        })}
      </div>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto bg-white sm:max-w-lg">
          <DialogHeader><DialogTitle className=" text-xl">{editing === "new" ? "New coupon" : `Edit ${editing}`}</DialogTitle></DialogHeader>
          <form
            id="coupon-form"
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(saveCoupon(editing === "new" ? null : editing, { ...f, maxDiscount: f.maxDiscount || null, usageLimit: f.usageLimit || null, validTill: f.validTill || null }), "Coupon saved");
            }}
          >
            <div className="space-y-1.5"><Label htmlFor="cp-code">Code</Label><Input id="cp-code" value={f.code} disabled={editing !== "new"} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })} /></div>
            <div className="space-y-1.5">
              <Label htmlFor="cp-type">Type</Label>
              <select id="cp-type" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} className="h-11 w-full rounded-xl border border-input bg-white px-3 text-sm">
                <option value="PERCENT">Percent off</option><option value="FLAT">Flat ₹ off</option><option value="FREE_SHIPPING">Free shipping</option>
              </select>
            </div>
            <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="cp-desc">Description (shown to customers)</Label><Input id="cp-desc" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
            {f.type !== "FREE_SHIPPING" && <div className="space-y-1.5"><Label htmlFor="cp-val">{f.type === "PERCENT" ? "Percent" : "Amount ₹"}</Label><Input id="cp-val" inputMode="numeric" value={f.value} onChange={num("value")} /></div>}
            {f.type === "PERCENT" && <div className="space-y-1.5"><Label htmlFor="cp-max">Max discount ₹</Label><Input id="cp-max" inputMode="numeric" value={f.maxDiscount} onChange={num("maxDiscount")} placeholder="No cap" /></div>}
            <div className="space-y-1.5"><Label htmlFor="cp-min">Min order ₹</Label><Input id="cp-min" inputMode="numeric" value={f.minOrder} onChange={num("minOrder")} /></div>
            <div className="space-y-1.5"><Label htmlFor="cp-limit">Usage limit</Label><Input id="cp-limit" inputMode="numeric" value={f.usageLimit} onChange={num("usageLimit")} placeholder="Unlimited" /></div>
            <div className="space-y-1.5"><Label htmlFor="cp-till">Valid till</Label><Input id="cp-till" type="date" value={f.validTill} onChange={(e) => setF({ ...f, validTill: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" className="size-4 accent-black" checked={f.firstOrderOnly} onChange={(e) => setF({ ...f, firstOrderOnly: e.target.checked })} /> First order only</label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" className="size-4 accent-black" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} /> Active</label>
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" form="coupon-form" disabled={pending}>Save coupon</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
