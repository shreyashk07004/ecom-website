"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useSession } from "./session-provider";

const KEY = "kc_wishlist_v1";

type Ctx = {
  ids: string[];
  has: (productId: string) => boolean;
  toggle: (productId: string, name?: string) => void;
  add: (productId: string) => void;
};

const WishlistContext = createContext<Ctx | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const synced = useRef<string | null>(null);

  useEffect(() => {
    try {
      setIds(JSON.parse(localStorage.getItem(KEY) || "[]"));
    } catch {
      setIds([]);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(ids));
  }, [ids, ready]);

  // Merge local wishlist into the account after login.
  useEffect(() => {
    if (!ready || !user || synced.current === user.id) return;
    synced.current = user.id;
    fetch("/api/wishlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ merge: ids }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { ids: string[] } | null) => d && setIds(d.ids))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user]);

  const persist = useCallback(
    (productId: string, on: boolean) => {
      if (!user) return;
      fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(on ? { add: productId } : { remove: productId }),
      }).catch(() => {});
    },
    [user],
  );

  const toggle = useCallback(
    (productId: string, name?: string) => {
      const on = !ids.includes(productId);
      persist(productId, on);
      toast(on ? `${name ?? "Item"} saved to wishlist` : `${name ?? "Item"} removed from wishlist`);
      setIds((prev) => (on ? (prev.includes(productId) ? prev : [...prev, productId]) : prev.filter((x) => x !== productId)));
    },
    [persist, ids],
  );

  const add = useCallback(
    (productId: string) => {
      setIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
      persist(productId, true);
    },
    [persist],
  );

  const value = useMemo(() => ({ ids, has: (id: string) => ids.includes(id), toggle, add }), [ids, toggle, add]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}
