import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';

const WishlistContext = createContext(null);
const STORAGE_KEY = 'stride_wishlist_v1';

const readLocal = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [ids, setIds] = useState(readLocal);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    const sync = async () => {
      try {
        const guestIds = readLocal();
        if (guestIds.length) {
          await api('/account/wishlist', { method: 'POST', body: { productIds: guestIds } });
          localStorage.removeItem(STORAGE_KEY);
        }
        const products = await api('/account/wishlist');
        if (alive) setIds(products.map((p) => p.id));
      } catch {
        /* keep local state */
      }
    };
    sync();
    return () => {
      alive = false;
    };
  }, [user]);

  useEffect(() => {
    if (user) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      /* storage unavailable */
    }
  }, [ids, user]);

  const toggle = useCallback(
    async (productId) => {
      const has = ids.includes(productId);
      setIds((prev) => (has ? prev.filter((id) => id !== productId) : [...prev, productId]));
      if (!user) return;
      try {
        if (has) await api(`/account/wishlist/${productId}`, { method: 'DELETE' });
        else await api('/account/wishlist', { method: 'POST', body: { productId } });
      } catch {
        setIds((prev) => (has ? [...prev, productId] : prev.filter((id) => id !== productId)));
      }
    },
    [ids, user]
  );

  const value = useMemo(
    () => ({ ids, count: ids.length, has: (id) => ids.includes(id), toggle }),
    [ids, toggle]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
