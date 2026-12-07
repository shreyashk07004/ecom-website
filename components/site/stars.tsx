import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({ rating, size = 14, className, count }: { rating: number; size?: number; className?: string; count?: number }) {
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span className="inline-flex" aria-label={`Rated ${rating.toFixed(1)} out of 5`} role="img">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            width={size}
            height={size}
            className={i <= Math.round(rating) ? "fill-ink text-ink" : "fill-transparent text-ink/30"}
            aria-hidden
          />
        ))}
      </span>
      {count !== undefined && <span className="text-xs text-muted-ink">({count})</span>}
    </span>
  );
}
