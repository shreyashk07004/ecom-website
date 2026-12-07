"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Panel } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { saveSettings, saveZones, setStoreOpen } from "@/lib/actions/admin";

type S = { freeShippingAbove: number; codFee: number; codMaxOrder: number; giftWrapFee: number; storeOpen: boolean; announcement: string };
type Z = { id: string; name: string; pincodePrefixes: string; standardFee: number; expressFee: number | null; standardDays: string; expressDays: string | null };

export function SettingsForm({ settings, zones }: { settings: S; zones: Z[] }) {
  const router = useRouter();
  const [s, setS] = useState(settings);
  const [z, setZ] = useState(zones);
  const [pending, start] = useTransition();
  const num = (k: keyof S) => (e: React.ChangeEvent<HTMLInputElement>) => setS({ ...s, [k]: Number(e.target.value.replace(/\D/g, "")) });
  const setZone = (i: number, k: keyof Z, v: string) => setZ(z.map((x, j) => (j === i ? { ...x, [k]: k === "standardFee" || k === "expressFee" ? (v === "" ? null : Number(v.replace(/\D/g, ""))) : v } : x)));
  const run = (p: Promise<{ ok: boolean; error?: string }>, msg: string) =>
    start(async () => {
      const r = await p;
      if (r.ok) {
        toast.success(msg);
        router.refresh();
      } else toast.error(r.error);
    });

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <Panel title="Store">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(saveSettings({ ...s, storeOpen: settings.storeOpen }), "Settings saved. The store is updated."); }}>
          <label className="flex items-center justify-between gap-3 rounded-2xl bg-canvas p-4 text-sm">
            <span><span className="font-medium">Accepting orders</span><span className="block text-muted-ink">When off, customers can browse but checkout is disabled and a banner shows.</span></span>
            <Switch checked={settings.storeOpen} disabled={pending} onCheckedChange={(v) => run(setStoreOpen(v), v ? "Store is open for orders" : "Store closed: customers can browse but not order")} />
          </label>
          <div className="space-y-1.5"><Label htmlFor="st-ann">Announcement bar</Label><Input id="st-ann" value={s.announcement} maxLength={140} onChange={(e) => setS({ ...s, announcement: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="st-free">Free shipping above ₹</Label><Input id="st-free" inputMode="numeric" value={s.freeShippingAbove} onChange={num("freeShippingAbove")} /></div>
            <div className="space-y-1.5"><Label htmlFor="st-wrap">Gift wrap fee ₹</Label><Input id="st-wrap" inputMode="numeric" value={s.giftWrapFee} onChange={num("giftWrapFee")} /></div>
            <div className="space-y-1.5"><Label htmlFor="st-cod">COD fee ₹</Label><Input id="st-cod" inputMode="numeric" value={s.codFee} onChange={num("codFee")} /></div>
            <div className="space-y-1.5"><Label htmlFor="st-codmax">COD max order ₹</Label><Input id="st-codmax" inputMode="numeric" value={s.codMaxOrder} onChange={num("codMaxOrder")} /></div>
          </div>
          <Button type="submit" disabled={pending}>Save settings</Button>
        </form>
      </Panel>
      <Panel title="Shipping zones">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(saveZones(z), "Shipping zones saved"); }}>
          <p className="text-xs text-muted-ink">Pincode prefixes are comma-separated; the longest match wins. Use * for the rest of India. Leave express fee blank to disable express.</p>
          {z.map((zone, i) => (
            <fieldset key={zone.id} className="grid grid-cols-2 gap-2 rounded-2xl bg-canvas p-3 sm:grid-cols-3">
              <legend className="sr-only">{zone.name}</legend>
              <div className="col-span-2 space-y-1 sm:col-span-1"><Label htmlFor={`z-${i}-n`} className="text-xs">Zone</Label><Input id={`z-${i}-n`} className="h-9" value={zone.name} onChange={(e) => setZone(i, "name", e.target.value)} /></div>
              <div className="col-span-2 space-y-1"><Label htmlFor={`z-${i}-p`} className="text-xs">Pincode prefixes</Label><Input id={`z-${i}-p`} className="h-9" value={zone.pincodePrefixes} onChange={(e) => setZone(i, "pincodePrefixes", e.target.value)} /></div>
              <div className="space-y-1"><Label htmlFor={`z-${i}-sf`} className="text-xs">Standard ₹</Label><Input id={`z-${i}-sf`} className="h-9" inputMode="numeric" value={zone.standardFee ?? ""} onChange={(e) => setZone(i, "standardFee", e.target.value)} /></div>
              <div className="space-y-1"><Label htmlFor={`z-${i}-sd`} className="text-xs">Std days</Label><Input id={`z-${i}-sd`} className="h-9" value={zone.standardDays} onChange={(e) => setZone(i, "standardDays", e.target.value)} /></div>
              <div className="space-y-1"><Label htmlFor={`z-${i}-ef`} className="text-xs">Express ₹</Label><Input id={`z-${i}-ef`} className="h-9" inputMode="numeric" value={zone.expressFee ?? ""} onChange={(e) => setZone(i, "expressFee", e.target.value)} placeholder="Off" /></div>
              <div className="space-y-1"><Label htmlFor={`z-${i}-ed`} className="text-xs">Exp days</Label><Input id={`z-${i}-ed`} className="h-9" value={zone.expressDays ?? ""} onChange={(e) => setZone(i, "expressDays", e.target.value)} /></div>
            </fieldset>
          ))}
          <Button type="submit" disabled={pending}>Save zones</Button>
        </form>
      </Panel>
    </div>
  );
}
