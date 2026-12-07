"use client";

import { useState } from "react";
import { BellRing } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/components/providers/session-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function NotifyMeButton({ variantId, productName, label, className, size = "default" }: { variantId: string; productName: string; label: string; className?: string; size?: "default" | "lg" | "sm" }) {
  const { user } = useSession();
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Button type="button" variant="outline" size={size} className={className} onClick={() => setOpen(true)}>
        <BellRing aria-hidden /> Notify me
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-white sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className=" text-xl">Get notified</DialogTitle>
            <DialogDescription>
              We&apos;ll WhatsApp you as soon as <strong>{productName} ({label})</strong> is back in stock.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const res = await fetch("/api/notify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ variantId, phone }) });
              const data = await res.json();
              setBusy(false);
              if (res.ok) {
                toast.success("Done! We'll let you know when it's back.");
                setOpen(false);
              } else toast.error(data.error);
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor={`notify-${variantId}`}>Mobile number</Label>
              <Input id={`notify-${variantId}`} inputMode="numeric" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile number" />
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              Notify me
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
