"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Building2, CheckCircle2, Mail, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { WhatsAppIcon } from "@/components/site/whatsapp-fab";
import { Button } from "@/components/ui/button";
import { setEnquiryHandled } from "@/lib/actions/admin";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

type E = { id: string; type: string; name: string; phone: string; email: string | null; company: string | null; quantity: string | null; message: string; handled: boolean; createdAt: string };

export function EnquiryList({ items }: { items: E[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  if (!items.length) return <p className="rounded-lg bg-white p-10 text-center text-muted-ink ring-1 ring-border">No enquiries yet.</p>;
  return (
    <ul className="space-y-3">
      {items.map((e) => (
        <li key={e.id} className={cn("rounded-lg bg-white p-5 ring-1 ring-border", e.handled && "opacity-60")}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="flex items-center gap-2 font-medium">
                {e.type === "BULK_CORPORATE" ? <Building2 className="size-4 text-ink" aria-hidden /> : <MessageCircle className="size-4 text-ink" aria-hidden />}
                {e.name}{e.company && <span className="text-muted-ink">· {e.company}</span>}
              </p>
              <p className="text-xs text-muted-ink">{e.type === "BULK_CORPORATE" ? "Corporate / bulk" : "Contact form"} · {formatDateTime(e.createdAt)}{e.quantity && ` · Qty: ${e.quantity}`}</p>
            </div>
            {e.handled && <span className="flex items-center gap-1 text-xs text-ink"><CheckCircle2 className="size-4" /> Handled</span>}
          </div>
          <p className="mt-3 text-sm whitespace-pre-line">{e.message}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <a href={`https://wa.me/91${e.phone}?text=${encodeURIComponent(`Namaste ${e.name.split(" ")[0]}, thank you for reaching out to Kesar & Co.!`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#25D366] px-3 text-white"><WhatsAppIcon className="size-4" /> WhatsApp</a>
            <a href={`tel:+91${e.phone}`} className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 ring-1 ring-border"><Phone className="size-4" /> {e.phone}</a>
            {e.email && <a href={`mailto:${e.email}`} className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 ring-1 ring-border"><Mail className="size-4" /> Email</a>}
            <Button size="sm" variant={e.handled ? "ghost" : "default"} className="ml-auto" disabled={pending} onClick={() => start(async () => { await setEnquiryHandled(e.id, !e.handled); toast.success(e.handled ? "Marked open" : "Marked handled"); router.refresh(); })}>
              {e.handled ? "Reopen" : "Mark handled"}
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
