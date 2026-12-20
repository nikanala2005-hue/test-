import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const LS_KEY = 'autodrive_cart_v1';

const readLocal = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((i) => i?.productId) : [];
  } catch {
    return [];
  }
};

const fromServer = (items) =>
  items.map((item) => ({ productId: item.product.id, quantity: item.quantity, product: item.product }));

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState(() => readLocal());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (user) {
        const local = readLocal();
        try {
          const data = local.length
            ? await api.post('/cart/merge', {
                items: local.map((i) => ({ productId: i.productId, quantity: i.quantity })),
              })
            : await api.get('/cart');
          if (!cancelled) {
            setItems(fromServer(data.items));
            localStorage.removeItem(LS_KEY);
          }
        } catch {
          /* keep local cart if the server is unreachable */
        }
      } else if (!cancelled) {
        setItems(readLocal());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!user) localStorage.setItem(LS_KEY, JSON.stringify(items));
  }, [items, user]);

  const add = useCallback(
    async (product, quantity = 1) => {
      if (!product) return;
      if (product.stock !== undefined && product.stock <= 0) {
        toast.error('این محصول در حال حاضر موجود نیست.');
        return;
      }
      setBusy(true);
      try {
        if (user) {
          const data = await api.post('/cart', { productId: product.id, quantity });
          setItems(fromServer(data.items));
        } else {
          setItems((prev) => {
            const existing = prev.find((i) => i.productId === product.id);
            if (existing) {
              return prev.map((i) =>
                i.productId === product.id ? { ...i, quantity: Math.min(i.quantity + quantity, 20) } : i
              );
            }
            return [...prev, { productId: product.id, quantity, product }];
          });
        }
        toast.success(`«${product.name}» به سبد خرید اضافه شد.`);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setBusy(false);
      }
    },
    [user, toast]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      const qty = Math.min(Math.max(quantity, 1), 20);
      if (user) {
        try {
          const data = await api.patch(`/cart/${productId}`, { quantity: qty });
          setItems(fromServer(data.items));
        } catch (err) {
          toast.error(err.message);
        }
      } else {
        setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i)));
      }
    },
    [user, toast]
  );

  const remove = useCallback(
    async (productId) => {
      if (user) {
        try {
          const data = await api.del(`/cart/${productId}`);
          setItems(fromServer(data.items));
        } catch (err) {
          toast.error(err.message);
        }
      } else {
        setItems((prev) => prev.filter((i) => i.productId !== productId));
      }
      toast.info('محصول از سبد خرید حذف شد.');
    },
    [user, toast]
  );

  const clear = useCallback(async () => {
    if (user) {
      try {
        await api.del('/cart');
      } catch {
        /* ignore */
      }
    }
    setItems([]);
    localStorage.removeItem(LS_KEY);
  }, [user]);

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);

  const value = useMemo(
    () => ({ items, count, subtotal, add, updateQuantity, remove, clear, busy, setItems }),
    [items, count, subtotal, add, updateQuantity, remove, clear, busy]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
