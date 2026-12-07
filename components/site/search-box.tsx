"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Clock, Loader2, Search, X } from "lucide-react";
import { rupees } from "@/lib/format";
import { cn } from "@/lib/utils";

type Suggestion = {
  products: { slug: string; name: string; image: string; price: number; category: string }[];
  categories: { slug: string; name: string }[];
};

const RECENT_KEY = "kc_recent_searches";

function getRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveRecentSearch(q: string) {
  const t = q.trim();
  if (!t) return;
  const next = [t, ...getRecent().filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6);
  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
}

export function SearchBox({ className, autoFocus, onNavigate }: { className?: string; autoFocus?: boolean; onNavigate?: () => void }) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Suggestion | null>(null);
  const [recent, setRecent] = useState<string[]>([]);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) {
      setData(null);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q.trim())}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then(setData)
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const go = (term: string) => {
    saveRecentSearch(term);
    setOpen(false);
    onNavigate?.();
    router.push(`/shop?q=${encodeURIComponent(term.trim())}`);
  };

  const done = () => {
    if (q.trim()) saveRecentSearch(q);
    setOpen(false);
    onNavigate?.();
  };

  return (
    <div ref={wrap} className={cn("relative", className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) go(q);
        }}
      >
        <label htmlFor={id} className="sr-only">
          Search products
        </label>
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-ink" aria-hidden />
        <input
          id={id}
          type="search"
          value={q}
          autoFocus={autoFocus}
          autoComplete="off"
          placeholder="Search almonds, goda masala, chakli…"
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setRecent(getRecent());
            setOpen(true);
          }}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          className="h-11 w-full rounded-full border border-border bg-canvas pr-10 pl-10 text-sm outline-none placeholder:text-muted-ink/80 focus:border-ink focus:bg-white focus:ring-3 focus:ring-ink/25 [&::-webkit-search-cancel-button]:hidden"
        />
        {loading ? (
          <Loader2 className="absolute top-1/2 right-3.5 size-4 -translate-y-1/2 animate-spin text-muted-ink" aria-hidden />
        ) : (
          q && (
            <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 hover:bg-muted">
              <X className="size-4" />
            </button>
          )
        )}
      </form>

      {open && (q.trim().length >= 2 ? !!data : recent.length > 0) && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-border bg-white shadow-xl shadow-ink/10">
          {q.trim().length < 2 ? (
            <div className="p-3">
              <div className="mb-2 flex items-center justify-between px-1">
                <p className="label-caps text-muted-ink">Recent searches</p>
                <button
                  type="button"
                  className="text-xs text-ink hover:underline"
                  onClick={() => {
                    localStorage.removeItem(RECENT_KEY);
                    setRecent([]);
                  }}
                >
                  Clear
                </button>
              </div>
              <ul>
                {recent.map((r) => (
                  <li key={r}>
                    <button type="button" onClick={() => go(r)} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-canvas">
                      <Clock className="size-4 text-muted-ink" aria-hidden /> {r}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : data && data.products.length + data.categories.length === 0 ? (
            <p className="p-4 text-sm text-muted-ink">No matches for “{q}”. Try “almond” or “masala”.</p>
          ) : (
            data && (
              <div className="max-h-[70vh] overflow-y-auto p-2">
                {data.categories.map((c) => (
                  <Link key={c.slug} href={`/category/${c.slug}`} onClick={done} className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-canvas">
                    <Search className="size-4 text-muted-ink" aria-hidden />
                    <span>
                      in <strong>{c.name}</strong>
                    </span>
                  </Link>
                ))}
                {data.products.map((p) => (
                  <Link key={p.slug} href={`/product/${p.slug}`} onClick={done} className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-canvas">
                    <Image src={p.image} alt="" width={44} height={44} className="size-11 rounded-lg bg-canvas" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{p.name}</span>
                      <span className="block text-xs text-muted-ink">{p.category}</span>
                    </span>
                    <span className="text-sm font-medium">from {rupees(p.price)}</span>
                  </Link>
                ))}
                <button type="button" onClick={() => go(q)} className="mt-1 w-full rounded-lg px-2 py-2 text-left text-sm font-medium text-ink hover:bg-canvas">
                  See all results for “{q}”
                </button>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
