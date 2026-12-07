import { useId } from "react";
import { cn } from "@/lib/utils";

/*
 * DESIGN.md signature "Gradient Mesh Backdrop": cream → sherbet → lavender →
 * indigo → ruby/magenta stops, washed horizontally as organic blurred blobs.
 * Rendered as SVG (not a flat CSS gradient), per the spec. Only documented
 * gradient stops are used.
 */
export function GradientMesh({ className, fade = true }: { className?: string; fade?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id={`mesh-${id}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="70" />
          </filter>
          <linearGradient id={`fade-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
          </linearGradient>
        </defs>
        <rect width="1440" height="640" fill="#ffffff" />
        <g filter={`url(#mesh-${id})`}>
          <ellipse cx="140" cy="140" rx="360" ry="220" fill="#f5e9d4" />
          <ellipse cx="420" cy="80" rx="300" ry="180" fill="#9b6829" opacity="0.35" />
          <ellipse cx="640" cy="200" rx="340" ry="200" fill="#b9b9f9" />
          <ellipse cx="920" cy="110" rx="320" ry="190" fill="#533afd" opacity="0.85" />
          <ellipse cx="1150" cy="230" rx="300" ry="200" fill="#f96bee" opacity="0.75" />
          <ellipse cx="1340" cy="90" rx="280" ry="200" fill="#ea2261" opacity="0.8" />
          <ellipse cx="760" cy="40" rx="260" ry="110" fill="#665efd" opacity="0.7" />
        </g>
        {fade && <rect width="1440" height="640" fill={`url(#fade-${id})`} />}
      </svg>
    </div>
  );
}
