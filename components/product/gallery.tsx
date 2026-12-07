"use client";

import Image from "next/image";
import { useState } from "react";
import { ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const [origin, setOrigin] = useState("50% 50%");
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);
  const src = images[active] ?? images[0];

  return (
    <div className="flex flex-col-reverse gap-3 self-start md:flex-row md:items-start lg:sticky lg:top-24">
      {images.length > 1 && (
        <div className="flex gap-2 md:flex-col" role="tablist" aria-label="Product images">
          {images.map((img, i) => (
            <button
              key={img}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Show image ${i + 1}`}
              onClick={() => setActive(i)}
              className={cn("overflow-hidden rounded-2xl bg-white ring-2 transition", i === active ? "ring-ink" : "ring-transparent hover:ring-border")}
            >
              <Image src={img} alt="" width={80} height={80} className="size-16 sm:size-20" />
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        className="relative block w-full flex-1 cursor-zoom-in overflow-hidden rounded-lg bg-surface ring-1 ring-line"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
        onClick={() => setOpen(true)}
        aria-label={`Zoom image of ${name}`}
      >
        <Image
          src={src}
          alt={`${name}, image ${active + 1}`}
          width={700}
          height={700}
          priority
          className="aspect-square w-full transition-transform duration-200"
          style={{ transform: hover ? "scale(1.8)" : "scale(1)", transformOrigin: origin }}
        />
        <span className="absolute right-4 bottom-4 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs shadow-sm">
          <ZoomIn className="size-3.5" aria-hidden /> Tap to zoom
        </span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[min(92vw,900px)] bg-white p-2 sm:max-w-[min(92vw,900px)]">
          <DialogTitle className="sr-only">{name}</DialogTitle>
          <div className="overflow-auto rounded-2xl">
            <Image src={src} alt={name} width={1200} height={1200} className="w-[160%] max-w-none sm:w-full" />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
