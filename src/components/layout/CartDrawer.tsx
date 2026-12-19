'use client';

import Link from 'next/link';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { Drawer } from '@/components/ui/Drawer';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { formatPrice } from '@/lib/format';

export function CartDrawer() {
  const { lines, isOpen, closeCart, removeLine, setQuantity, subtotal, count, savings } = useCart();

  return (
    <Drawer
      open={isOpen}
      onClose={closeCart}
      title={`سبد خرید${count ? ` (${new Intl.NumberFormat('fa-IR').format(count)})` : ''}`}
      side="left"
      footer={
        lines.length ? (
          <div className="space-y-3">
            {savings > 0 ? (
              <div className="flex items-center justify-between text-[12px] text-emerald-700">
                <span>سود شما از این خرید</span>
                <span>{formatPrice(savings)}</span>
              </div>
            ) : null}
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-muted">جمع سبد</span>
              <span className="font-semibold text-ink">{formatPrice(subtotal)}</span>
            </div>
            <Link href="/checkout" onClick={closeCart} className="btn-primary w-full">
              تکمیل خرید
            </Link>
            <Link href="/cart" onClick={closeCart} className="btn-outline w-full">
              مشاهده سبد خرید
            </Link>
            <p className="pt-1 text-center text-[11px] text-muted">
              ارسال رایگان برای سفارش‌های بالای ۵٫۰۰۰٫۰۰۰ تومان
            </p>
          </div>
        ) : null
      }
    >
      {lines.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-8 py-16 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cream-100">
            <ShoppingBag size={26} className="text-ink-700" strokeWidth={1.2} />
          </div>
          <p className="mt-5 text-[15px] font-medium text-ink">سبد خرید شما خالی است</p>
          <p className="mt-2 text-[12px] leading-6 text-muted">
            مجموعه‌ای از کیف و کفش چرم دست‌دوز در انتظار شماست.
          </p>
          <Link href="/shop" onClick={closeCart} className="btn-primary mt-6">
            شروع خرید
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {lines.map((line) => (
            <li key={line.key} className="flex gap-3 px-5 py-4">
              <Link href={`/product/${line.slug}`} onClick={closeCart} className="shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={line.image} alt={line.name} className="h-24 w-24 object-cover" />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/product/${line.slug}`}
                    onClick={closeCart}
                    className="text-[13px] font-medium leading-6 text-ink hover:opacity-70"
                  >
                    {line.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeLine(line.key)}
                    aria-label="حذف از سبد"
                    className="text-muted transition-colors hover:text-rose-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className="mt-1 flex items-center gap-2 text-[11px] text-muted">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full border border-line"
                    style={{ backgroundColor: line.colorHex }}
                  />
                  {line.color}
                  {line.size ? ` · سایز ${line.size}` : ''}
                </p>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <QuantityStepper
                    value={line.quantity}
                    max={line.maxQuantity}
                    size="sm"
                    onChange={(next) => setQuantity(line.key, next)}
                  />
                  <span className="text-[13px] font-semibold text-ink">
                    {formatPrice(line.price * line.quantity)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}
