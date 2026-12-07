"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="flex w-full max-w-md gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
        const data = await res.json();
        setBusy(false);
        if (res.ok) {
          toast.success("You're subscribed! Watch your inbox for festive offers.");
          setEmail("");
        } else toast.error(data.error ?? "Couldn't subscribe");
      }}
    >
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        className={
          dark
            ? "h-10 min-w-0 flex-1 rounded-sm border border-white/25 bg-white/10 px-3 text-[15px] text-inverse outline-none placeholder:text-inverse/60 focus:border-inverse"
            : "h-10 min-w-0 flex-1 rounded-sm border border-hairline-input bg-white px-3 text-[15px] text-ink outline-none placeholder:text-muted-ink focus:border-action"
        }
      />
      <Button type="submit" variant={dark ? "inverse" : "default"} disabled={busy} className="h-10">
        Subscribe
      </Button>
    </form>
  );
}
