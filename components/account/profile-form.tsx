"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile } from "@/lib/actions/account";

export function ProfileForm({ name, email, phone }: { name: string; email: string; phone: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [n, setN] = useState(name);
  const [e, setE] = useState(email);
  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(ev) => {
        ev.preventDefault();
        start(async () => {
          const r = await updateProfile({ name: n, email: e });
          if (r.ok) {
            toast.success("Profile updated");
            router.refresh();
          } else toast.error(r.error);
        });
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="p-name">Full name</Label>
        <Input id="p-name" value={n} onChange={(x) => setN(x.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="p-phone">Mobile number</Label>
        <Input id="p-phone" value={`+91 ${phone}`} disabled />
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="p-email">Email (for invoices)</Label>
        <Input id="p-email" type="email" value={e} onChange={(x) => setE(x.target.value)} placeholder="you@example.com" />
      </div>
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
