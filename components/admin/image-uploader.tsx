"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";

export function ImageUploader({ images, onChange, max = 6 }: { images: string[]; onChange: (imgs: string[]) => void; max?: number }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const urls: string[] = [];
    for (const f of Array.from(files).slice(0, max - images.length)) {
      const fd = new FormData();
      fd.append("file", f);
      const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const d = await r.json();
      if (r.ok) urls.push(d.url);
      else toast.error(d.error ?? "Upload failed");
    }
    onChange([...images, ...urls]);
    setBusy(false);
    if (ref.current) ref.current.value = "";
  };
  return (
    <div className="flex flex-wrap gap-3">
      {images.map((src, i) => (
        <div key={src + i} className="group relative size-24 overflow-hidden rounded-2xl bg-canvas ring-1 ring-border">
          <Image src={src} alt="" fill sizes="96px" className="object-cover" unoptimized={src.startsWith("/api/")} />
          {i === 0 && <span className="absolute bottom-1 left-1 rounded-full bg-ink/80 px-1.5 text-[10px] text-white">Main</span>}
          <button type="button" onClick={() => onChange(images.filter((_, j) => j !== i))} className="absolute top-1 right-1 rounded-full bg-white/90 p-1 shadow" aria-label="Remove image">
            <X className="size-3" />
          </button>
        </div>
      ))}
      {images.length < max && (
        <button type="button" onClick={() => ref.current?.click()} className="flex size-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-ink/20 text-xs text-muted-ink hover:border-ink hover:text-muted-ink">
          {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          Upload
        </button>
      )}
      <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
    </div>
  );
}
