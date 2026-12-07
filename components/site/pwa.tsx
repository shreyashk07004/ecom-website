"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Registers the service worker and shows an "Add to Home Screen" prompt on supported browsers. */
export function PwaSetup() {
  const [evt, setEvt] = useState<BeforeInstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      } else {
        // Dev chunks keep the same URL while their contents change, so a cache-first
        // worker would serve stale JS. Remove any worker left over from earlier runs.
        navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister())).catch(() => {});
        if ("caches" in window) caches.keys().then((keys) => keys.filter((k) => k.startsWith("kc-")).forEach((k) => caches.delete(k))).catch(() => {});
      }
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      if (localStorage.getItem("kc_install_dismissed")) return;
      setEvt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!evt || hidden) return null;
  return (
    <div className="no-print fixed inset-x-3 bottom-24 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-border bg-white p-3 shadow-xl md:bottom-6">
      <div className="flex size-10 items-center justify-center rounded-xl bg-action text-inverse">
        <Download className="size-5" aria-hidden />
      </div>
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-medium">Install the Kesar &amp; Co. app</p>
        <p className="text-xs text-muted-ink">Faster re-orders, right from your home screen.</p>
      </div>
      <Button
        size="sm"
        onClick={async () => {
          await evt.prompt();
          setHidden(true);
        }}
      >
        Install
      </Button>
      <button
        type="button"
        aria-label="Dismiss"
        className="rounded-full p-1 hover:bg-muted"
        onClick={() => {
          localStorage.setItem("kc_install_dismissed", "1");
          setHidden(true);
        }}
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
