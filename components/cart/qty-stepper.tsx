"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function QtyStepper({
  value,
  onChange,
  max = 50,
  size = "md",
  className,
  label = "Quantity",
}: {
  value: number;
  onChange: (v: number) => void;
  max?: number;
  size?: "sm" | "md";
  className?: string;
  label?: string;
}) {
  const h = size === "sm" ? "h-8" : "h-10";
  const w = size === "sm" ? "w-8" : "w-10";
  return (
    <div className={cn("inline-flex items-center rounded-full border border-ink/20 bg-white", h, className)} role="group" aria-label={label}>
      <button type="button" className={cn("flex items-center justify-center rounded-l-full hover:bg-canvas", h, w)} onClick={() => onChange(value - 1)} aria-label="Decrease quantity">
        <Minus className="size-3.5" />
      </button>
      <span className="min-w-6 text-center text-sm font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={cn("flex items-center justify-center rounded-r-full hover:bg-canvas disabled:opacity-40", h, w)}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
