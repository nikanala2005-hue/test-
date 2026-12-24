'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/cart';
import { toFa } from '@/lib/format';
import { CartIcon, CheckIcon } from './Icons';

export default function AddToCart({ product }) {
  const { add } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const addToCart = () => {
    add(product, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  const buyNow = () => {
    add(product, qty);
    router.push('/cart');
  };

  return (
    <div className="mt-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setQty((value) => Math.max(1, value - 1))}
            className="h-11 w-11 text-lg font-bold text-muted transition hover:text-brand"
            aria-label="کاهش تعداد"
          >
            −
          </button>
          <span className="w-8 text-center text-sm font-extrabold">{toFa(qty)}</span>
          <button
            type="button"
            onClick={() => setQty((value) => Math.min(10, value + 1))}
            className="h-11 w-11 text-lg font-bold text-muted transition hover:text-brand"
            aria-label="افزایش تعداد"
          >
            +
          </button>
        </div>

        <button type="button" onClick={addToCart} className="btn-primary flex-1">
          {added ? <CheckIcon className="h-4 w-4" /> : <CartIcon className="h-4 w-4" />}
          {added ? 'به سبد اضافه شد' : 'افزودن به سبد خرید'}
        </button>
      </div>

      <button type="button" onClick={buyNow} className="btn-ghost mt-2 w-full">
        خرید سریع و تسویه
      </button>
    </div>
  );
}
