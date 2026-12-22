import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'stride_cart_v1';

const readCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const itemKey = (productId, size, color) => `${productId}__${size || ''}__${color || ''}`;

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable */
    }
  }, [items]);

  const add = useCallback((product, { size, color, qty = 1 } = {}) => {
    const key = itemKey(product.id, size, color);
    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: Math.min(item.qty + qty, item.maxStock || 10) } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          brand: product.brand?.name || '',
          image: product.images?.[0] || '',
          price: product.price,
          comparePrice: product.comparePrice || null,
          size: size || '',
          color: color || '',
          qty,
          maxStock:
            product.sizes?.find((s) => s.size === size)?.stock ?? product.sizes?.[0]?.stock ?? 10,
        },
      ];
    });
    setOpen(true);
  }, []);

  const remove = useCallback((key) => setItems((prev) => prev.filter((item) => item.key !== key)), []);

  const updateQty = useCallback(
    (key, qty) =>
      setItems((prev) =>
        prev.map((item) =>
          item.key === key ? { ...item, qty: Math.max(1, Math.min(Number(qty) || 1, item.maxStock || 10)) } : item
        )
      ),
    []
  );

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    return { items, count, subtotal, add, remove, updateQty, clear, open, setOpen };
  }, [items, add, remove, updateQty, clear, open]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
