"use client";

import { Link2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { WhatsAppIcon } from "@/components/site/whatsapp-fab";

export function ShareButtons({ title, path }: { title: string; path: string }) {
  const url = () => `${window.location.origin}${path}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url());
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-ink">Share:</span>
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          window.open(`https://wa.me/?text=${encodeURIComponent(`${title} from Kesar & Co. ${url()}`)}`, "_blank", "noopener");
        }}
        className="rounded-full border border-border bg-white p-2 text-[#128C7E] hover:bg-canvas"
        aria-label="Share on WhatsApp"
      >
        <WhatsAppIcon className="size-4" />
      </a>
      <button type="button" onClick={copy} className="rounded-full border border-border bg-white p-2 hover:bg-canvas" aria-label="Copy link">
        <Link2 className="size-4" />
      </button>
      <button
        type="button"
        onClick={async () => {
          if (navigator.share) await navigator.share({ title, url: url() }).catch(() => {});
          else await copy();
        }}
        className="rounded-full border border-border bg-white p-2 hover:bg-canvas sm:hidden"
        aria-label="More share options"
      >
        <Share2 className="size-4" />
      </button>
    </div>
  );
}
