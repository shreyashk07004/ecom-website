"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/components/providers/session-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function EnquiryForm({ type }: { type: "CONTACT" | "BULK_CORPORATE" }) {
  const { user } = useSession();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const corporate = type === "BULK_CORPORATE";

  if (sent)
    return (
      <div className="flex flex-col items-center rounded-lg bg-white p-10 text-center ring-1 ring-border" role="status">
        <CheckCircle2 className="size-12 text-ink" aria-hidden />
        <p className="mt-4 text-2xl">Thank you!</p>
        <p className="mt-2 text-muted-ink">{corporate ? "Our gifting team will call you within one working day with options and a quote." : "We've received your message and will reply within a few hours."}</p>
        <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
          Send another
        </Button>
      </div>
    );

  return (
    <form
      className="space-y-4 rounded-lg bg-white p-6 ring-1 ring-border sm:p-8"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setBusy(true);
        const res = await fetch("/api/enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type, ...Object.fromEntries(fd) }),
        });
        const data = await res.json();
        setBusy(false);
        if (res.ok) setSent(true);
        else toast.error(data.error);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${type}-name`}>Your name *</Label>
          <Input id={`${type}-name`} name="name" required defaultValue={user?.name} autoComplete="name" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${type}-phone`}>Mobile number *</Label>
          <Input id={`${type}-phone`} name="phone" required inputMode="numeric" defaultValue={user?.phone} autoComplete="tel" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${type}-email`}>Email</Label>
          <Input id={`${type}-email`} name="email" type="email" autoComplete="email" />
        </div>
        {corporate ? (
          <>
            <div className="space-y-1.5">
              <Label htmlFor={`${type}-company`}>Company</Label>
              <Input id={`${type}-company`} name="company" autoComplete="organization" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`${type}-qty`}>How many hampers?</Label>
              <select id={`${type}-qty`} name="quantity" className="h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm">
                <option>50 – 100</option>
                <option>100 – 500</option>
                <option>500 – 1,000</option>
                <option>1,000+</option>
              </select>
            </div>
          </>
        ) : null}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${type}-message`}>{corporate ? "Tell us about the occasion, budget and delivery date *" : "Message *"}</Label>
        <Textarea id={`${type}-message`} name="message" required minLength={10} rows={4} />
      </div>
      <Button type="submit" size="lg" disabled={busy} className="w-full sm:w-auto">
        {busy ? "Sending…" : corporate ? "Request a quote" : "Send message"}
      </Button>
    </form>
  );
}
