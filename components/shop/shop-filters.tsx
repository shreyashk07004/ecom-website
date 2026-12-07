"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type Cat = { slug: string; name: string };

const TAG_FILTERS = [
  ["jain", "Jain"],
  ["no-onion-garlic", "No onion-garlic"],
  ["spicy", "Spicy"],
  ["sugar-free", "Sugar-free"],
  ["vegan", "Vegan"],
  ["bestseller", "Bestseller"],
  ["new", "New"],
] as const;

const PRICE_RANGES = [
  ["", "", "Any price"],
  ["0", "199", "Under ₹200"],
  ["200", "499", "₹200 – ₹499"],
  ["500", "999", "₹500 – ₹999"],
  ["1000", "", "₹1,000 & above"],
] as const;

const QUICK_TABS = [
  ["", "All"],
  ["bestseller", "Bestsellers"],
  ["new", "New"],
] as const;

export const SORT_OPTIONS = [
  ["popular", "Popularity"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["newest", "Newest first"],
  ["rating", "Top rated"],
] as const;

function useUrlState() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    if (!("page" in patch)) next.delete("page");
    const qs = next.toString();
    start(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  return { sp, set, pending, pathname };
}

function FilterBody({ categories, showCategory }: { categories: Cat[]; showCategory: boolean }) {
  const { sp, set } = useUrlState();
  const tags = sp.get("tags")?.split(",").filter(Boolean) ?? [];
  const toggleTag = (t: string) => {
    const next = tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t];
    set({ tags: next.join(",") || null });
  };
  const min = sp.get("min") ?? "";
  const max = sp.get("max") ?? "";

  return (
    <div className="space-y-8">
      {showCategory && (
        <fieldset>
          <legend className="label-caps mb-3 text-muted-ink">Category</legend>
          <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
            {[{ slug: "", name: "All products" }, ...categories].map((c) => {
              const active = (sp.get("category") ?? "") === c.slug;
              return (
                <button
                  key={c.slug || "all"}
                  type="button"
                  onClick={() => set({ category: c.slug || null })}
                  aria-pressed={active}
                  className={cn("rounded-full border px-3 py-1.5 text-sm transition lg:border-0 lg:px-0 lg:py-0.5", active ? "border-ink bg-action text-inverse lg:bg-transparent lg:text-ink lg:underline lg:underline-offset-4" : "border-line bg-surface lg:bg-transparent hover:text-muted-ink")}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="label-caps mb-3 text-muted-ink">Price</legend>
        <div className="space-y-2">
          {PRICE_RANGES.map(([lo, hi, label]) => {
            const id = `price-${lo}-${hi}`;
            return (
              <label key={id} htmlFor={id} className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input id={id} type="radio" name="price" className="size-4 accent-black" checked={min === lo && max === hi} onChange={() => set({ min: lo || null, max: hi || null })} />
                {label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label-caps mb-3 text-muted-ink">Dietary &amp; more</legend>
        <div className="space-y-2">
          {TAG_FILTERS.map(([t, label]) => (
            <label key={t} htmlFor={`tag-${t}`} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input id={`tag-${t}`} type="checkbox" className="size-4 rounded accent-black" checked={tags.includes(t)} onChange={() => toggleTag(t)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label-caps mb-3 text-muted-ink">Availability &amp; rating</legend>
        <div className="space-y-2">
          <label htmlFor="in-stock" className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input id="in-stock" type="checkbox" className="size-4 accent-black" checked={sp.get("inStock") === "1"} onChange={(e) => set({ inStock: e.target.checked ? "1" : null })} />
            In stock only
          </label>
          {["4", "3"].map((r) => (
            <label key={r} htmlFor={`rating-${r}`} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input id={`rating-${r}`} type="checkbox" className="size-4 accent-black" checked={sp.get("rating") === r} onChange={(e) => set({ rating: e.target.checked ? r : null })} />
              {r}★ &amp; above
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function ShopToolbar({ categories, showCategory, total }: { categories: Cat[]; showCategory: boolean; total: number }) {
  const { sp, set, pending, pathname } = useUrlState();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const activeCount = ["tags", "min", "max", "inStock", "rating", ...(showCategory ? ["category"] : [])].reduce(
    (n, k) => n + (k === "tags" ? (sp.get("tags")?.split(",").filter(Boolean).length ?? 0) : sp.get(k) ? 1 : 0),
    0,
  );
  const q = sp.get("q");
  const tagList = sp.get("tags")?.split(",").filter(Boolean) ?? [];

  return (
    <>
      {/* DESIGN.md collection toolbar: calm cream band, filter pill left, segmented tabs + sort right */}
      <div className="sticky top-20 z-30 -mx-4 mb-8 flex flex-wrap items-center gap-3 bg-canvas px-4 py-4 sm:mx-0 sm:px-0">
        <Button variant="outline" className="lg:hidden" onClick={() => setOpen(true)}>
          <SlidersHorizontal aria-hidden /> Filters {activeCount > 0 && <span className="rounded-full bg-action px-1.5 text-[11px] text-inverse">{activeCount}</span>}
        </Button>
        <p className="body-small hidden text-muted-ink sm:block" aria-live="polite">
          {pending ? "Updating…" : `${total} product${total === 1 ? "" : "s"}`}
          {q && (
            <>
              {" "}for <strong className="font-medium text-ink">“{q}”</strong>
              <button type="button" onClick={() => set({ q: null })} className="ml-1 inline-flex rounded-full p-0.5 align-middle hover:bg-surface-muted" aria-label="Clear search">
                <X className="size-3.5" />
              </button>
            </>
          )}
        </p>
        {activeCount > 0 && (
          <button type="button" onClick={() => router.replace(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { scroll: false })} className="body-small hidden text-ink underline underline-offset-4 hover:text-muted-ink lg:inline">
            Clear filters
          </button>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Quick filter" className="flex items-center gap-1.5">
            {QUICK_TABS.map(([tag, label]) => {
              const active = tag === "" ? !tagList.some((t) => t === "bestseller" || t === "new") : tagList.includes(tag);
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => set({ tags: [...tagList.filter((t) => t !== "bestseller" && t !== "new"), ...(tag ? [tag] : [])].join(",") || null })}
                  className={cn(
                    "label-caps h-9 rounded-full border px-4 transition-colors",
                    active ? "border-ink bg-action text-inverse" : "border-ink/40 bg-transparent text-ink hover:border-ink",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <label htmlFor="sort" className="sr-only">
            Sort by
          </label>
          <select
            id="sort"
            value={sp.get("sort") ?? "popular"}
            onChange={(e) => set({ sort: e.target.value === "popular" ? null : e.target.value })}
            className="label-caps h-9 rounded-full border border-ink/40 bg-transparent px-4 text-ink outline-none hover:border-ink focus:border-ink"
          >
            {SORT_OPTIONS.map(([v, l]) => (
              <option key={v} value={v}>
                Sort: {l}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="max-h-[85dvh] rounded-t-3xl bg-surface p-0">
          <SheetHeader className="border-b border-border px-5 py-4">
            <SheetTitle className="display-section">Filters</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto px-5 py-4">
            <FilterBody categories={categories} showCategory={showCategory} />
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-border p-4">
            <Button variant="outline" onClick={() => router.replace(pathname, { scroll: false })}>
              Clear all
            </Button>
            <Button onClick={() => setOpen(false)}>Show {total} results</Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

export function ShopSidebar({ categories, showCategory }: { categories: Cat[]; showCategory: boolean }) {
  return (
    <aside className="hidden lg:block" aria-label="Filters">
      <div className="sticky top-24 py-4">
        <FilterBody categories={categories} showCategory={showCategory} />
      </div>
    </aside>
  );
}

export function LoadMore({ nextPage }: { nextPage: number }) {
  const { set, pending } = useUrlState();
  return (
    <div className="mt-10 flex justify-center">
      <Button variant="outline" size="lg" disabled={pending} onClick={() => set({ page: String(nextPage) })}>
        {pending ? "Loading…" : "Load more"}
      </Button>
    </div>
  );
}
