'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'halachin_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      /* ignore malformed storage */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage may be unavailable */
    }
  }, [items, ready]);

  const value = useMemo(() => {
    const add = (product, qty = 1) => {
      setItems((prev) => {
        const index = prev.findIndex((item) => item.id === product.id);
        if (index > -1) {
          const next = [...prev];
          next[index] = { ...next[index], qty: Math.min(next[index].qty + qty, 10) };
          return next;
        }
        return [
          ...prev,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            price: Number(product.price),
            image: product.image,
            qty: Math.min(qty, 10),
          },
        ];
      });
    };

    const remove = (id) => setItems((prev) => prev.filter((item) => item.id !== id));
    const setQty = (id, qty) =>
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, qty: Math.max(1, Math.min(10, qty)) } : item)),
      );
    const clear = () => setItems([]);

    return {
      items,
      ready,
      add,
      remove,
      setQty,
      clear,
      count: items.reduce((sum, item) => sum + item.qty, 0),
      subtotal: items.reduce((sum, item) => sum + item.price * item.qty, 0),
    };
  }, [items, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
