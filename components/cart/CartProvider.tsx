"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { CartSummary } from "@/lib/types";

type CartContextValue = {
  cart: CartSummary;
  setCart: (cart: CartSummary) => void;
  refresh: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ initialCart, children }: { initialCart: CartSummary; children: React.ReactNode }) {
  const [cart, setCartState] = useState<CartSummary>(initialCart);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const setCart = useCallback(
    (next: CartSummary) => {
      setCartState(next);
      router.refresh();
    },
    [router],
  );

  const refresh = useCallback(() => {
    router.refresh();
  }, [router]);

  const value = useMemo(() => ({ cart, setCart, refresh, open, setOpen }), [cart, setCart, refresh, open]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
