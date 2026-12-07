"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CreditCard, FileText, RefreshCcw, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/cart-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cancelOrder, reorderItems, requestReturn } from "@/lib/actions/account";

const REASONS = ["Pack arrived damaged or leaking", "Received the wrong item", "Item missing from the order", "Quality not as expected"];

export function OrderActions({ orderId, cancellable, returnable, payable }: { orderId: string; cancellable: boolean; returnable: boolean; payable: boolean }) {
  const router = useRouter();
  const { addMany, setDrawerOpen } = useCart();
  const [pending, start] = useTransition();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");

  return (
    <div className="flex flex-wrap gap-2">
      {payable && (
        <Link href={`/pay/${orderId}`} className={buttonVariants({})}>
          <CreditCard aria-hidden /> Complete payment
        </Link>
      )}
      <Button
        variant="outline"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await reorderItems(orderId);
            if (!r.ok || !r.data) return void toast.error(r.ok ? "Nothing to reorder" : r.error);
            if (!r.data.items.length) return void toast.error("These items are no longer available.");
            addMany(r.data.items);
            toast.success(`Added ${r.data.items.length} item${r.data.items.length > 1 ? "s" : ""} to your cart at today's prices${r.data.skipped ? ` (${r.data.skipped} unavailable)` : ""}`);
            setDrawerOpen(true);
          })
        }
      >
        <RefreshCcw aria-hidden /> Reorder
      </Button>
      <a href={`/invoice/${orderId}`} target="_blank" rel="noopener" className={buttonVariants({ variant: "outline" })}>
        <FileText aria-hidden /> Download invoice
      </a>
      {cancellable && (
        <Button variant="destructive" onClick={() => setCancelOpen(true)}>
          <XCircle aria-hidden /> Cancel order
        </Button>
      )}
      {returnable && (
        <Button variant="outline" onClick={() => setReturnOpen(true)}>
          <RotateCcw aria-hidden /> Request return
        </Button>
      )}

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="bg-white sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className=" text-xl">Cancel this order?</DialogTitle>
            <DialogDescription>Any prepaid amount will be refunded to the original payment method within 5–7 working days.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>Keep order</Button>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await cancelOrder(orderId);
                  setCancelOpen(false);
                  if (r.ok) {
                    toast.success("Order cancelled");
                    router.refresh();
                  } else toast.error(r.error);
                })
              }
            >
              Yes, cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={returnOpen} onOpenChange={setReturnOpen}>
        <DialogContent className="bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className=" text-xl">Request a return</DialogTitle>
            <DialogDescription>Tell us what went wrong. We&apos;ll arrange a pickup or refund within 48 hours.</DialogDescription>
          </DialogHeader>
          <fieldset className="space-y-2">
            <legend className="sr-only">Reason</legend>
            {REASONS.map((r) => (
              <label key={r} className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input type="radio" name="reason" className="size-4 accent-black" checked={reason === r} onChange={() => setReason(r)} /> {r}
              </label>
            ))}
          </fieldset>
          <div className="space-y-1.5">
            <Label htmlFor="return-details">More details (optional)</Label>
            <Textarea id="return-details" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={200} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReturnOpen(false)}>Close</Button>
            <Button
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await requestReturn(orderId, { reason: details ? `${reason}: ${details}` : reason });
                  setReturnOpen(false);
                  if (r.ok) {
                    toast.success("Return requested. We'll be in touch soon.");
                    router.refresh();
                  } else toast.error(r.error);
                })
              }
            >
              Submit request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
