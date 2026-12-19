'use client';

import Link from 'next/link';
import { ArrowLeft, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { formatPrice } from '@/lib/format';

export default function CartPage() {
  const { lines, subtotal, savings, removeLine, setQuantity, ready, count } = useCart();

  if (!ready) {
    return (
      <div className="container-luxe py-16">
        <div className="skeleton h-8 w-40" />
        <div className="mt-8 space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="skeleton h-28 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="container-luxe flex flex-col items-center justify-center py-24 text-center">
        <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-cream-100">
          <ShoppingBag size={38} strokeWidth={1} className="text-ink-700" />
          <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-cream-300" />
        </div>
        <h1 className="mt-8 text-[22px] font-semibold text-ink">سبد خرید شما خالی است</h1>
        <p className="mt-3 max-w-sm text-[12.5px] leading-7 text-muted">
          هنوز محصولی به سبد اضافه نکرده‌اید. مجموعه کیف و کفش چرم دست‌دوز ماجوری در انتظار شماست.
        </p>
        <Link href="/shop" className="btn-primary mt-8">
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  return (
    <div className="container-luxe py-10">
      <div className="flex items-end justify-between border-b border-line pb-5">
        <h1 className="text-[24px] font-semibold text-ink">سبد خرید</h1>
        <p className="text-[12px] text-muted">{new Intl.NumberFormat('fa-IR').format(count)} کالا</p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          <ul className="divide-y divide-line border-y border-line">
            {lines.map((line) => (
              <li key={line.key} className="flex gap-4 py-5">
                <Link href={`/product/${line.slug}`} className="shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={line.image} alt={line.name} className="h-28 w-28 object-cover sm:h-32 sm:w-32" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link href={`/product/${line.slug}`} className="text-[13.5px] font-medium text-ink hover:opacity-70">
                        {line.name}
                      </Link>
                      <p className="mt-1.5 flex items-center gap-2 text-[11.5px] text-muted">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full border border-line"
                          style={{ backgroundColor: line.colorHex }}
                        />
                        {line.color}
                        {line.size ? ` · سایز ${line.size}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeLine(line.key)}
                      aria-label="حذف کالا"
                      className="text-muted transition-colors hover:text-rose-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="mt-auto flex items-end justify-between pt-4">
                    <QuantityStepper
                      value={line.quantity}
                      max={line.maxQuantity}
                      onChange={(next) => setQuantity(line.key, next)}
                    />
                    <div className="text-left">
                      <p className="text-[13.5px] font-semibold text-ink">{formatPrice(line.price * line.quantity)}</p>
                      {line.compareAtPrice && line.compareAtPrice > line.price ? (
                        <p className="mt-0.5 text-[11px] text-muted line-through">
                          {formatPrice(line.compareAtPrice * line.quantity)}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <Link href="/shop" className="mt-6 inline-flex items-center gap-2 text-[12px] text-ink hover:text-muted">
            <ArrowLeft size={14} className="rotate-180" />
            ادامه خرید
          </Link>
        </div>

        <aside className="h-fit border border-line bg-cream-50 p-6 lg:sticky lg:top-[200px]">
          <h2 className="text-[14px] font-semibold text-ink">خلاصه سفارش</h2>
          <dl className="mt-5 space-y-3 text-[12.5px]">
            <div className="flex items-center justify-between">
              <dt className="text-muted">جمع کالاها</dt>
              <dd className="text-ink">{formatPrice(subtotal)}</dd>
            </div>
            {savings > 0 ? (
              <div className="flex items-center justify-between text-emerald-700">
                <dt>تخفیف محصولات</dt>
                <dd>{formatPrice(savings)}</dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <dt className="text-muted">هزینه ارسال</dt>
              <dd className="text-muted">در مرحله بعد</dd>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3 text-[14px] font-semibold">
              <dt className="text-ink">مبلغ قابل پرداخت</dt>
              <dd className="text-ink">{formatPrice(subtotal)}</dd>
            </div>
          </dl>
          <Link href="/checkout" className="btn-primary mt-6 w-full">
            ادامه فرآیند خرید
          </Link>
          <p className="mt-4 text-center text-[10.5px] leading-5 text-muted">
            ارسال رایگان برای سفارش‌های بالای ۵٫۰۰۰٫۰۰۰ تومان
          </p>
        </aside>
      </div>
    </div>
  );
}
