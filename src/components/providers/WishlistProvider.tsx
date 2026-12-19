'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type WishItem = {
  id: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  compareAtPrice?: number | null;
};

type WishlistContextValue = {
  items: WishItem[];
  count: number;
  ready: boolean;
  isSaved: (id: string) => boolean;
  toggle: (item: WishItem) => boolean;
  remove: (id: string) => void;
};

const STORAGE_KEY = 'majori:wishlist:v1';
const WishlistContext = createContext<WishlistContextValue | null>(null);

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}

export function WishlistProvider({
  children,
  authenticated,
}: {
  children: React.ReactNode;
  authenticated: boolean;
}) {
  const [items, setItems] = useState<WishItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  // Merge the server wishlist for signed-in customers.
  useEffect(() => {
    if (!authenticated || !ready) return;
    let active = true;
    fetch('/api/wishlist')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.items) return;
        setItems((prev) => {
          const map = new Map(prev.map((i) => [i.id, i]));
          for (const item of data.items as WishItem[]) map.set(item.id, item);
          return Array.from(map.values());
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [authenticated, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items, ready]);

  const toggle = useCallback(
    (item: WishItem) => {
      let added = false;
      setItems((prev) => {
        const exists = prev.some((i) => i.id === item.id);
        added = !exists;
        return exists ? prev.filter((i) => i.id !== item.id) : [...prev, item];
      });
      if (authenticated) {
        fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: item.id }),
        }).catch(() => {});
      }
      return added;
    },
    [authenticated]
  );

  const remove = useCallback(
    (id: string) => {
      setItems((prev) => prev.filter((i) => i.id !== id));
      if (authenticated) {
        fetch(`/api/wishlist?productId=${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
      }
    },
    [authenticated]
  );

  const value = useMemo<WishlistContextValue>(
    () => ({
      items,
      count: items.length,
      ready,
      isSaved: (id: string) => items.some((i) => i.id === id),
      toggle,
      remove,
    }),
    [items, ready, toggle, remove]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
