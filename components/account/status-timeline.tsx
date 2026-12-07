import { Check, CircleX, RotateCcw } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import { STATUS_FLOW, STATUS_LABEL, type OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type H = { status: string; note: string | null; createdAt: Date | string };

/** Visual status timeline: the happy path, with cancel/return branches. */
export function StatusTimeline({ status, history }: { status: string; history: H[] }) {
  const when = (s: string) => history.find((h) => h.status === s);
  const branch = ["CANCELLED", "RETURN_REQUESTED", "RETURNED"].includes(status);
  const flow: OrderStatus[] =
    status === "CANCELLED"
      ? [...STATUS_FLOW.filter((s) => when(s)), "CANCELLED"]
      : status === "RETURN_REQUESTED" || status === "RETURNED"
        ? [...STATUS_FLOW, "RETURN_REQUESTED", ...(status === "RETURNED" ? (["RETURNED"] as OrderStatus[]) : [])]
        : STATUS_FLOW;
  const currentIdx = flow.indexOf(status as OrderStatus);

  return (
    <ol className="relative space-y-0" aria-label="Order status">
      {flow.map((s, i) => {
        const h = when(s);
        const done = i <= currentIdx;
        const current = i === currentIdx;
        const bad = s === "CANCELLED";
        const ret = s.startsWith("RETURN");
        return (
          <li key={s} className="relative flex gap-4 pb-6 last:pb-0">
            {i < flow.length - 1 && <span className={cn("absolute top-7 left-[13px] h-[calc(100%-1.5rem)] w-0.5", i < currentIdx ? "bg-action" : "bg-border")} aria-hidden />}
            <span
              className={cn(
                "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full ring-4 ring-white",
                bad ? "bg-destructive text-white" : ret && done ? "bg-surface-muted text-ink" : done ? "bg-action text-white" : "bg-canvas text-muted-ink ring-border",
                current && !branch && status !== "DELIVERED" && "animate-pulse",
              )}
            >
              {bad ? <CircleX className="size-4" /> : ret ? <RotateCcw className="size-3.5" /> : done ? <Check className="size-4" /> : <span className="size-2 rounded-full bg-current" />}
            </span>
            <div className="pt-0.5">
              <p className={cn("text-sm font-medium", !done && "text-muted-ink")}>{STATUS_LABEL[s]}</p>
              {h && <p className="text-xs text-muted-ink">{formatDateTime(h.createdAt)}{h.note ? ` · ${h.note}` : ""}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "DELIVERED" ? "bg-surface-muted text-ink" : status === "CANCELLED" ? "bg-destructive/10 text-destructive" : status.startsWith("RETURN") ? "bg-surface-muted text-muted-ink" : "bg-surface-muted text-ink";
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", tone)}>{STATUS_LABEL[status as OrderStatus] ?? status}</span>;
}

export function PaymentBadge({ status }: { status: string }) {
  const tone = status === "PAID" ? "bg-surface-muted text-ink" : status === "FAILED" ? "bg-destructive/10 text-destructive" : status === "REFUNDED" ? "bg-surface-muted text-ink" : "bg-surface-muted text-muted-ink";
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium", tone)}>{status.charAt(0) + status.slice(1).toLowerCase()}</span>;
}
