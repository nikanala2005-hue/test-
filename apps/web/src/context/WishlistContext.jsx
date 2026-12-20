import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [ids, setIds] = useState([]);

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      setIds([]);
      return;
    }
    api
      .get('/wishlist')
      .then((data) => {
        if (!cancelled) setIds(data.items.map((p) => p.id));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const toggle = useCallback(
    async (product) => {
      if (!user) {
        toast.info('برای افزودن به علاقه‌مندی‌ها ابتدا وارد حساب خود شوید.');
        return false;
      }
      try {
        const data = await api.post('/wishlist', { productId: product.id });
        setIds((prev) => (data.active ? [...prev, product.id] : prev.filter((id) => id !== product.id)));
        toast.success(data.active ? 'به علاقه‌مندی‌ها اضافه شد.' : 'از علاقه‌مندی‌ها حذف شد.');
        return data.active;
      } catch (err) {
        toast.error(err.message);
        return false;
      }
    },
    [user, toast]
  );

  const value = useMemo(() => ({ ids, toggle, has: (id) => ids.includes(id) }), [ids, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
