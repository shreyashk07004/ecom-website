import { percentOff, rupees } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Price({ price, mrp, className, size = "md" }: { price: number; mrp?: number; className?: string; size?: "sm" | "md" | "lg" }) {
  const off = mrp ? percentOff(price, mrp) : 0;
  return (
    <span className={cn("tnum inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tracking-[-0.42px]", className)}>
      <span className={cn("font-normal text-ink", size === "lg" ? "display-md" : size === "sm" ? "text-sm" : "text-base")}>{rupees(price)}</span>
      {off > 0 && (
        <>
          <span className={cn("text-muted-ink line-through", size === "lg" ? "text-base" : "text-xs")}>
            <span className="sr-only">MRP </span>
            {rupees(mrp!)}
          </span>
          <span className={cn("text-ruby", size === "lg" ? "text-sm" : "text-xs")}>{off}% off</span>
        </>
      )}
    </span>
  );
}
