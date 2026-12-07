"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { setStoreOpen } from "@/lib/actions/admin";
import { cn } from "@/lib/utils";

export function StoreToggle({ open, dark }: { open: boolean; dark?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className={cn("flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium", open ? "bg-surface-muted text-ink" : "bg-destructive/10 text-destructive", dark && open && "bg-white/10 text-white", dark && !open && "bg-destructive/40 text-white")}>
      <Switch
        checked={open}
        disabled={pending}
        onCheckedChange={(v) =>
          start(async () => {
            const r = await setStoreOpen(v);
            if (r.ok) {
              toast.success(v ? "Store is open for orders" : "Store closed: customers can browse but not order");
              router.refresh();
            } else toast.error(r.error);
          })
        }
        aria-label="Store accepting orders"
      />
      {open ? "Store open" : "Store closed"}
    </label>
  );
}
