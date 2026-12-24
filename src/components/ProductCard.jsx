'use client';

import Link from 'next/link';
import { useState } from 'react';
import { discountPercent, money, toFa } from '@/lib/format';
import { useCart } from '@/lib/cart';
import Rating from './Rating';
import { CartIcon, CheckIcon } from './Icons';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const off = discountPercent(Number(product.price), Number(product.compare_price));

  const handleAdd = () => {
    add(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="group card flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <Link href={`/product/${product.slug}`} className="relative block aspect-square overflow-hidden bg-soft">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        {off > 0 ? (
          <span className="absolute right-3 top-3 rounded-full bg-brand px-2 py-1 text-[11px] font-extrabold text-white shadow-sm">
            {product.discount_label ?? `${toFa(off)}٪`}
          </span>
        ) : null}
        {product.badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-navy/90 px-2.5 py-1 text-[11px] font-bold text-white">
            {product.badge}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-brand">{product.brand}</span>
          <Rating value={product.rating} reviews={product.reviews_count} />
        </div>

        <Link href={`/product/${product.slug}`} className="clamp-2 text-sm font-bold leading-6 text-ink transition hover:text-brand">
          {product.name}
        </Link>
        <p className="clamp-2 text-xs leading-5 text-muted">{product.description}</p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="leading-tight">
            {off > 0 ? (
              <div className="text-[11px] text-slate-400 line-through">{money(product.compare_price)}</div>
            ) : null}
            <div className="text-sm font-extrabold text-navy">
              {money(product.price)}
              <span className="mr-1 text-[11px] font-medium text-muted">تومان</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className={`btn shrink-0 px-3 py-2 text-xs text-white transition ${
              added ? 'bg-emerald-600' : 'bg-brand hover:bg-brand-dark'
            }`}
            aria-label={`افزودن ${product.name} به سبد خرید`}
          >
            {added ? <CheckIcon className="h-4 w-4" /> : <CartIcon className="h-4 w-4" />}
            {added ? 'اضافه شد' : 'خرید'}
          </button>
        </div>
      </div>
    </article>
  );
}
