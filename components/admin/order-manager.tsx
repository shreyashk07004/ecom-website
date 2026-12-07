"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowRight, FileText, IndianRupee, Printer, Tag as TagIcon, XCircle } from "lucide-react";
import { toast } from "sonner";
import { WhatsAppIcon } from "@/components/site/whatsapp-fab";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { markRefunded, saveOrderNote, updateOrderStatus } from "@/lib/actions/admin";
import { STATUS_LABEL, type OrderStatus } from "@/lib/types";

const COURIERS = ["Delhivery", "Blue Dart", "India Post", "DTDC", "Shiprocket"];

export function OrderManager({
  order,
  next,
  whatsappText,
}: {
  order: { id: string; orderNumber: string; status: string; paymentStatus: string; courierName: string | null; trackingNumber: string | null; notes: string | null; phone: string };
  next: OrderStatus | null;
  whatsappText: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [dialog, setDialog] = useState<OrderStatus | null>(null);
  const [note, setNote] = useState("");
  const [courier, setCourier] = useState(order.courierName ?? COURIERS[0]);
  const [tracking, setTracking] = useState(order.trackingNumber ?? "");
  const [notes, setNotes] = useState(order.notes ?? "");
  const closed = ["CANCELLED", "RETURNED"].includes(order.status);

  const submit = (status: OrderStatus) =>
    start(async () => {
      const r = await updateOrderStatus(order.id, { status, note: note || undefined, ...(status === "SHIPPED" ? { courierName: courier, trackingNumber: tracking } : {}) });
      if (r.ok) {
        toast.success(`Order marked ${STATUS_LABEL[status]}`);
        setDialog(null);
        setNote("");
        router.refresh();
      } else toast.error(r.error);
    });

  const open = (s: OrderStatus) => {
    if (s === "SHIPPED" && !tracking) setTracking(`${courier.slice(0, 3).toUpperCase()}${Math.floor(1e9 + Math.random() * 9e9)}`);
    setDialog(s);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {next && !closed && (
          <Button size="lg" onClick={() => open(next)} disabled={pending}>
            Mark {STATUS_LABEL[next].toLowerCase()} <ArrowRight aria-hidden />
          </Button>
        )}
        {["PLACED", "CONFIRMED", "PACKED"].includes(order.status) && (
          <Button size="lg" variant="outline" className="text-destructive" onClick={() => open("CANCELLED")}>
            <XCircle aria-hidden /> Cancel order
          </Button>
        )}
        {order.status === "DELIVERED" && (
          <Button size="lg" variant="outline" onClick={() => open("RETURN_REQUESTED")}>Log return request</Button>
        )}
        {order.paymentStatus === "PAID" && closed && (
          <Button size="lg" variant="outline" disabled={pending} onClick={() => start(async () => { const r = await markRefunded(order.id); if (r.ok) { toast.success("Marked refunded"); router.refresh(); } else toast.error(r.error); })}>
            <IndianRupee aria-hidden /> Mark refunded
          </Button>
        )}
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        <a href={`https://wa.me/91${order.phone}?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#25D366] px-4 font-medium text-white hover:bg-[#1ebe5a]">
          <WhatsAppIcon className="size-4" /> Notify on WhatsApp
        </a>
        <a href={`/invoice/${order.id}`} target="_blank" rel="noopener" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 ring-1 ring-border hover:bg-canvas"><FileText className="size-4" /> Invoice</a>
        <a href={`/admin-print/packing?ids=${order.id}`} target="_blank" rel="noopener" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 ring-1 ring-border hover:bg-canvas"><Printer className="size-4" /> Packing slip</a>
        <a href={`/admin-print/labels?ids=${order.id}`} target="_blank" rel="noopener" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 ring-1 ring-border hover:bg-canvas"><TagIcon className="size-4" /> Label</a>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="int-notes">Internal notes</Label>
        <Textarea id="int-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Only visible to admins" />
        <Button size="sm" variant="outline" disabled={pending || notes === (order.notes ?? "")} onClick={() => start(async () => { await saveOrderNote(order.id, notes); toast.success("Note saved"); router.refresh(); })}>
          Save note
        </Button>
      </div>

      <Dialog open={!!dialog} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className=" text-xl">{dialog && `Mark ${order.orderNumber} as ${STATUS_LABEL[dialog].toLowerCase()}?`}</DialogTitle>
            <DialogDescription>
              {dialog === "CANCELLED" ? "Stock will be returned to inventory. Paid orders are marked refunded." : dialog === "RETURNED" ? "Stock will be returned and a paid order refunded." : "The customer sees this update on their order page."}
            </DialogDescription>
          </DialogHeader>
          {dialog === "SHIPPED" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="courier">Courier</Label>
                <select id="courier" value={courier} onChange={(e) => setCourier(e.target.value)} className="h-11 w-full rounded-xl border border-input bg-white px-3 text-sm">
                  {COURIERS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tracking">Tracking number</Label>
                <Input id="tracking" value={tracking} onChange={(e) => setTracking(e.target.value)} />
              </div>
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="status-note">Note (optional)</Label>
            <Input id="status-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder={dialog === "CANCELLED" ? "Reason for cancelling" : "e.g. Packed with ice gel"} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Back</Button>
            <Button variant={dialog === "CANCELLED" ? "destructive" : "default"} disabled={pending || (dialog === "SHIPPED" && !tracking.trim())} onClick={() => dialog && submit(dialog)}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
