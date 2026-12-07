"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { BRAND } from "@/lib/brand";

export function DemoBanner() {
  const [hidden, setHidden] = useState(true);
  useEffect(() => setHidden(sessionStorage.getItem("kc_demo_banner") === "hidden"), []);
  if (hidden) return null;
  return (
    <div className="no-print relative bg-ink px-10 py-2 text-center text-xs text-inverse/80">
      <span>
        Demo store by <strong className="font-semibold text-inverse">{BRAND.agency}</strong>: no real orders or payments
      </span>
      <button
        type="button"
        onClick={() => {
          sessionStorage.setItem("kc_demo_banner", "hidden");
          setHidden(true);
        }}
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1.5 hover:bg-white/10"
        aria-label="Dismiss demo notice"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}
