import { Truck } from "lucide-react";
import { rupees } from "@/lib/format";

export function FreeShippingBar({ remaining, progress }: { remaining: number; progress: number }) {
  return (
    <div className="rounded-xl bg-surface-muted p-3">
      <p className="flex items-center gap-2 text-sm">
        <Truck className="size-4 text-muted-ink" aria-hidden />
        {remaining > 0 ? (
          <span>
            Add <strong>{rupees(remaining)}</strong> more for <strong>FREE shipping</strong>
          </span>
        ) : (
          <span className="font-medium text-ink">Yay! You&apos;ve unlocked FREE standard shipping</span>
        )}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free shipping">
        <div className="h-full rounded-full bg-action transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
