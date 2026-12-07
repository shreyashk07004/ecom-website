"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintBar({ title, back }: { title: string; back?: string }) {
  return (
    <div className="no-print sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-canvas px-4 py-3">
      <div className="flex items-center gap-3 text-sm">
        {back && (
          <a href={back} className="text-ink hover:underline">
            ← Back
          </a>
        )}
        <span className="font-medium">{title}</span>
      </div>
      <Button onClick={() => window.print()}>
        <Printer aria-hidden /> Print / Save as PDF
      </Button>
    </div>
  );
}
