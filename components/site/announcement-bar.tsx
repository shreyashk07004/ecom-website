import { Store } from "lucide-react";

/* Announcement strip on brand-dark-900 with caption type. */
export function AnnouncementBar({ text, storeOpen }: { text: string; storeOpen: boolean }) {
  return (
    <>
      {!storeOpen && (
        <div role="status" className="no-print body-small flex items-center justify-center gap-2 bg-canvas-cream px-4 py-2 text-center text-ink">
          <Store className="size-4 shrink-0" aria-hidden />
          Our kitchen is taking a short break, so ordering is paused. You can still browse and save favourites.
        </div>
      )}
      {text && <div className="no-print caption bg-brand-dark px-4 py-2.5 text-center text-inverse">{text}</div>}
    </>
  );
}
