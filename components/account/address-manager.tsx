"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteAddress, saveAddress, setDefaultAddress } from "@/lib/actions/account";

type A = { id: string; name: string; phone: string; line1: string; line2: string | null; landmark: string | null; city: string; state: string; pincode: string; isDefault: boolean };
type F = { name: string; phone: string; line1: string; line2: string; landmark: string; city: string; state: string; pincode: string; isDefault: boolean };
const EMPTY: F = { name: "", phone: "", line1: "", line2: "", landmark: "", city: "", state: "", pincode: "", isDefault: false };

export function AddressManager({ addresses }: { addresses: A[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<F>(EMPTY);
  const [confirmDelete, setConfirmDelete] = useState<A | null>(null);

  useEffect(() => {
    if (form.pincode.length !== 6) return;
    fetch(`/api/pincode?pincode=${form.pincode}`)
      .then((r) => r.json())
      .then((d) => d.ok && setForm((f) => ({ ...f, city: f.city || d.city, state: d.state })))
      .catch(() => {});
  }, [form.pincode]);

  const open = (a?: A) => {
    setForm(a ? { ...a, line2: a.line2 ?? "", landmark: a.landmark ?? "" } : EMPTY);
    setEditing(a ? a.id : "new");
  };
  const set = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: k === "phone" || k === "pincode" ? e.target.value.replace(/\D/g, "") : e.target.value });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="heading-md">Saved addresses</h2>
        <Button onClick={() => open()}>
          <Plus aria-hidden /> Add address
        </Button>
      </div>
      {addresses.length === 0 ? (
        <div className="flex flex-col items-center rounded-lg bg-white px-6 py-14 text-center ring-1 ring-border">
          <MapPin className="size-10 text-ink" aria-hidden />
          <p className="mt-3 text-xl">No saved addresses</p>
          <p className="mt-1 text-sm text-muted-ink">Add one now for a faster checkout.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <li key={a.id} className="flex flex-col rounded-lg bg-white p-5 text-sm ring-1 ring-border">
              <p className="flex items-center gap-2 font-medium">
                {a.name}
                {a.isDefault && <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-semibold uppercase">Default</span>}
              </p>
              <p className="mt-1 flex-1 text-muted-ink">
                {a.line1}
                {a.line2 && `, ${a.line2}`}
                {a.landmark && `, ${a.landmark}`}
                <br />
                {a.city}, {a.state} {a.pincode}
                <br />
                Phone: {a.phone}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => open(a)}>
                  <Pencil aria-hidden /> Edit
                </Button>
                {!a.isDefault && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() =>
                      start(async () => {
                        const r = await setDefaultAddress(a.id);
                        if (r.ok) {
                          toast.success("Default address updated");
                          router.refresh();
                        } else toast.error(r.error);
                      })
                    }
                  >
                    <Star aria-hidden /> Set default
                  </Button>
                )}
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setConfirmDelete(a)}>
                  <Trash2 aria-hidden /> Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto bg-white sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className=" text-xl">{editing === "new" ? "Add address" : "Edit address"}</DialogTitle>
            <DialogDescription>Enter the pincode first and we&apos;ll fill in the city and state.</DialogDescription>
          </DialogHeader>
          <form
            id="address-form"
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              start(async () => {
                const r = await saveAddress(editing === "new" ? null : editing, form);
                if (r.ok) {
                  toast.success("Address saved");
                  setEditing(null);
                  router.refresh();
                } else toast.error(r.error);
              });
            }}
          >
            {(
              [
                ["name", "Full name *", "name"],
                ["phone", "Mobile number *", "tel-national"],
                ["pincode", "Pincode *", "postal-code"],
                ["line1", "House / flat, street *", "address-line1"],
                ["line2", "Area / locality", "address-line2"],
                ["landmark", "Landmark", "off"],
                ["city", "City *", "address-level2"],
                ["state", "State *", "address-level1"],
              ] as const
            ).map(([k, label, ac]) => (
              <div key={k} className="space-y-1.5">
                <Label htmlFor={`am-${k}`}>{label}</Label>
                <Input id={`am-${k}`} value={form[k]} onChange={set(k)} autoComplete={ac} inputMode={k === "phone" || k === "pincode" ? "numeric" : undefined} maxLength={k === "pincode" ? 6 : k === "phone" ? 10 : undefined} />
              </div>
            ))}
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" className="size-4 accent-black" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />
              Make this my default address
            </label>
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" form="address-form" disabled={pending}>Save address</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <DialogContent className="bg-white sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className=" text-xl">Delete this address?</DialogTitle>
            <DialogDescription>{confirmDelete && `${confirmDelete.line1}, ${confirmDelete.city}`}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(null)}>Keep</Button>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await deleteAddress(confirmDelete!.id);
                  setConfirmDelete(null);
                  if (r.ok) {
                    toast.success("Address deleted");
                    router.refresh();
                  } else toast.error(r.error);
                })
              }
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
