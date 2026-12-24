'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart';
import { money, toFa } from '@/lib/format';
import { CartIcon, TrashIcon } from '@/components/Icons';

const SHIPPING = 99000;
const FREE_SHIPPING_FROM = 5000000;

export default function CartPage() {
  const { items, ready, remove, setQty, subtotal, count } = useCart();
  const shipping = subtotal >= FREE_SHIPPING_FROM || subtotal === 0 ? 0 : SHIPPING;
  const total = subtotal + shipping;

  if (!ready) {
    return <div className="shell py-16 text-center text-sm text-muted">در حال بارگذاری سبد خرید…</div>;
  }

  if (items.length === 0) {
    return (
      <div className="shell py-14">
        <div className="card mx-auto flex max-w-lg flex-col items-center gap-4 p-10 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <CartIcon className="h-7 w-7" />
          </span>
          <h1 className="text-lg font-black text-ink">سبد خرید شما خالی است</h1>
          <p className="text-xs leading-6 text-muted">
            محصولات مورد علاقه‌تان را به سبد اضافه کنید تا در اینجا ببینید.
          </p>
          <Link href="/shop" className="btn-primary mt-2">
            رفتن به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="shell py-6">
      <h1 className="mb-5 text-xl font-black text-ink">
        سبد خرید <span className="text-xs font-bold text-muted">({toFa(count)} کالا)</span>
      </h1>

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="card flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
              <Link href={`/product/${item.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-soft sm:h-24 sm:w-24">
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              </Link>

              <div className="min-w-0 flex-1">
                <Link href={`/product/${item.slug}`} className="clamp-2 text-xs font-bold text-ink hover:text-brand sm:text-sm">
                  {item.name}
                </Link>
                <p className="mt-1 text-[11px] text-muted">{item.brand}</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex items-center rounded-lg border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setQty(item.id, item.qty - 1)}
                      className="h-8 w-8 text-muted hover:text-brand"
                      aria-label="کاهش تعداد"
                    >
                      −
                    </button>
                    <span className="w-7 text-center text-xs font-bold">{toFa(item.qty)}</span>
                    <button
                      type="button"
                      onClick={() => setQty(item.id, item.qty + 1)}
                      className="h-8 w-8 text-muted hover:text-brand"
                      aria-label="افزایش تعداد"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="flex items-center gap-1 text-[11px] font-bold text-rose-500 hover:text-rose-600"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                    حذف
                  </button>
                </div>
              </div>

              <div className="shrink-0 text-end">
                <div className="text-sm font-extrabold text-navy">{money(item.price * item.qty)}</div>
                <div className="text-[10px] text-muted">تومان</div>
              </div>
            </div>
          ))}

          <Link href="/shop" className="inline-block text-xs font-bold text-brand hover:underline">
            ← ادامه خرید
          </Link>
        </div>

        <aside className="card h-fit p-4 sm:p-5">
          <h2 className="text-sm font-extrabold text-ink">خلاصه سفارش</h2>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-muted">جمع کالاها</dt>
              <dd className="font-bold text-ink">{money(subtotal)} تومان</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">هزینه ارسال</dt>
              <dd className="font-bold text-ink">{shipping === 0 ? 'رایگان' : `${money(shipping)} تومان`}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
              <dt className="font-extrabold text-ink">مبلغ قابل پرداخت</dt>
              <dd className="font-black text-brand">{money(total)} تومان</dd>
            </div>
          </dl>

          {shipping > 0 ? (
            <p className="mt-3 rounded-xl bg-brand-soft p-2.5 text-[10px] leading-5 text-brand">
              با خرید {money(FREE_SHIPPING_FROM - subtotal)} تومان بیشتر، ارسال شما رایگان می‌شود.
            </p>
          ) : null}

          <Link href="/checkout" className="btn-primary mt-4 w-full">
            ادامه فرآیند خرید
          </Link>
          <Link href="/shop" className="btn-ghost mt-2 w-full text-xs">
            افزودن کالای بیشتر
          </Link>
        </aside>
      </div>
    </div>
  );
}
