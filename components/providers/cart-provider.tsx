"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { QuoteJSON } from "@/lib/cart-server";
import type { CartItem } from "@/lib/types";
import { useSession } from "./session-provider";

const STORAGE_KEY = "kc_cart_v1";
const COUPON_KEY = "kc_coupon_v1";

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  count: number;
  quote: QuoteJSON | null;
  quoteLoading: boolean;
  couponCode: string | null;
  setCouponCode: (code: string | null) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addVariant: (variantId: string, qty?: number, opts?: { comboKey?: string; silent?: boolean; name?: string }) => void;
  addHamper: (hamperId: string, opts?: { giftWrap?: boolean; giftMessage?: string; name?: string }) => void;
  addMany: (items: CartItem[]) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  qtyOfVariant: (variantId: string) => number;
  refreshQuote: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export const itemKey = (i: CartItem) => (i.kind === "variant" ? `v:${i.variantId}` : `h:${i.hamperId}`);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [couponCode, setCouponCodeState] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quote, setQuote] = useState<QuoteJSON | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteNonce, setQuoteNonce] = useState(0);
  const syncedFor = useRef<string | null>(null);

  // Load from localStorage
  useEffect(() => {
    setItems(load<CartItem[]>(STORAGE_KEY, []));
    setCouponCodeState(load<string | null>(COUPON_KEY, null));
    setReady(true);
  }, []);

  // Persist
  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  // Merge with the server cart once after login
  useEffect(() => {
    if (!ready || !user || syncedFor.current === user.id) return;
    syncedFor.current = user.id;
    fetch("/api/cart/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { items: CartItem[] } | null) => {
        if (data?.items) setItems(data.items);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user]);

  // Save to server (debounced) while logged in
  useEffect(() => {
    if (!ready || !user || syncedFor.current !== user.id) return;
    const t = setTimeout(() => {
      fetch("/api/cart/sync", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }) }).catch(() => {});
    }, 800);
    return () => clearTimeout(t);
  }, [items, user, ready]);

  // Live quote from the server (prices are never computed on the client)
  useEffect(() => {
    if (!ready) return;
    if (!items.length) {
      setQuote(null);
      return;
    }
    const ctrl = new AbortController();
    setQuoteLoading(true);
    const t = setTimeout(() => {
      fetch("/api/cart/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, couponCode }),
        signal: ctrl.signal,
      })
        .then((r) => r.json())
        .then((q: QuoteJSON) => {
          setQuote(q);
          // Drop items the server no longer recognises (deleted / deactivated products, or IDs
          // from an older database), so the badge count never shows phantom items.
          if (!Array.isArray(q?.lines)) return;
          const kept = new Set(q.lines.map((l) => l.key));
          const gone = new Set(items.map(itemKey).filter((k) => !kept.has(k)));
          if (gone.size) setItems((prev) => prev.filter((x) => !gone.has(itemKey(x))));
        })
        .catch(() => {})
        .finally(() => setQuoteLoading(false));
    }, 150);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [items, couponCode, ready, quoteNonce]);

  const setCouponCode = useCallback((code: string | null) => {
    setCouponCodeState(code);
    if (code) localStorage.setItem(COUPON_KEY, JSON.stringify(code));
    else localStorage.removeItem(COUPON_KEY);
  }, []);

  const addVariant = useCallback<CartContextValue["addVariant"]>((variantId, qty = 1, opts = {}) => {
    setItems((prev) => {
      const i = prev.findIndex((x) => x.kind === "variant" && x.variantId === variantId);
      if (i >= 0) {
        const next = [...prev];
        const cur = next[i] as Extract<CartItem, { kind: "variant" }>;
        next[i] = { ...cur, qty: Math.min(50, cur.qty + qty), comboKey: opts.comboKey ?? cur.comboKey };
        return next;
      }
      return [...prev, { kind: "variant", variantId, qty, ...(opts.comboKey ? { comboKey: opts.comboKey } : {}) }];
    });
    if (!opts.silent) {
      toast.success(opts.name ? `${opts.name} added to cart` : "Added to cart", {
        action: { label: "View cart", onClick: () => setDrawerOpen(true) },
      });
    }
  }, []);

  const addHamper = useCallback<CartContextValue["addHamper"]>((hamperId, opts = {}) => {
    setItems((prev) => {
      const i = prev.findIndex((x) => x.kind === "hamper" && x.hamperId === hamperId);
      if (i >= 0) {
        const next = [...prev];
        const cur = next[i] as Extract<CartItem, { kind: "hamper" }>;
        next[i] = { ...cur, qty: Math.min(50, cur.qty + 1), giftWrap: opts.giftWrap ?? cur.giftWrap, giftMessage: opts.giftMessage ?? cur.giftMessage };
        return next;
      }
      return [...prev, { kind: "hamper", hamperId, qty: 1, giftWrap: !!opts.giftWrap, giftMessage: opts.giftMessage }];
    });
    toast.success(opts.name ? `${opts.name} added to cart` : "Hamper added to cart", {
      action: { label: "View cart", onClick: () => setDrawerOpen(true) },
    });
  }, []);

  const addMany = useCallback((add: CartItem[]) => {
    setItems((prev) => {
      const next = [...prev];
      for (const a of add) {
        const i = next.findIndex((x) => itemKey(x) === itemKey(a));
        if (i >= 0) next[i] = { ...next[i], ...a, qty: Math.min(50, next[i].qty + a.qty) } as CartItem;
        else next.push(a);
      }
      return next;
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      qty <= 0 ? prev.filter((x) => itemKey(x) !== key) : prev.map((x) => (itemKey(x) === key ? { ...x, qty: Math.min(50, qty) } : x)),
    );
  }, []);

  const remove = useCallback((key: string) => setItems((prev) => prev.filter((x) => itemKey(x) !== key)), []);
  const clear = useCallback(() => {
    setItems([]);
    setCouponCode(null);
  }, [setCouponCode]);

  const qtyOfVariant = useCallback(
    (variantId: string) => items.find((x) => x.kind === "variant" && x.variantId === variantId)?.qty ?? 0,
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      count: items.reduce((s, i) => s + i.qty, 0),
      quote,
      quoteLoading,
      couponCode,
      setCouponCode,
      drawerOpen,
      setDrawerOpen,
      addVariant,
      addHamper,
      addMany,
      setQty,
      remove,
      clear,
      qtyOfVariant,
      refreshQuote: () => setQuoteNonce((n) => n + 1),
    }),
    [items, ready, quote, quoteLoading, couponCode, setCouponCode, drawerOpen, addVariant, addHamper, addMany, setQty, remove, clear, qtyOfVariant],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
