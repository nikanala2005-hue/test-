'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart } from '@/lib/cart';
import { money, toFa } from '@/lib/format';
import { CheckIcon, ShieldIcon, TruckIcon } from '@/components/Icons';

const SHIPPING = 99000;
const FREE_SHIPPING_FROM = 5000000;

const EMPTY_FORM = { name: '', phone: '', city: '', address: '', postalCode: '', note: '' };

export default function CheckoutPage() {
  const { items, subtotal, clear, ready } = useCart();
  const [user, setUser] = useState(null);
  const [checkingUser, setCheckingUser] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((response) => response.json())
      .then((data) => {
        setUser(data.user ?? null);
        if (data.user?.name) setForm((current) => ({ ...current, name: data.user.name }));
      })
      .catch(() => setUser(null))
      .finally(() => setCheckingUser(false));
  }, []);

  const shipping = subtotal >= FREE_SHIPPING_FROM || subtotal === 0 ? 0 : SHIPPING;
  const total = subtotal + shipping;

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: items.map((item) => ({ id: item.id, qty: item.qty })), customer: form }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'ثبت سفارش انجام نشد');
      setOrder({ ...data.order, items });
      clear();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (order) {
    return (
      <div className="shell py-14">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckIcon className="h-8 w-8" />
          </span>
          <h1 className="mt-4 text-lg font-black text-ink">سفارش شما ثبت شد</h1>
          <p className="mt-2 text-xs leading-6 text-muted">
            شماره سفارش <span className="font-bold text-ink">#{money(order.id)}</span> با موفقیت ایجاد شد. همکاران ما
            برای هماهنگی ارسال با شما تماس می‌گیرند.
          </p>
          <p className="mt-1 text-xs text-muted">
            مبلغ سفارش: <span className="font-extrabold text-brand">{money(order.total)} تومان</span>
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link href="/account" className="btn-primary text-xs">
              پیگیری سفارش‌ها
            </Link>
            <Link href="/shop" className="btn-ghost text-xs">
              ادامه خرید
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!ready || checkingUser) {
    return <div className="shell py-16 text-center text-sm text-muted">در حال بارگذاری…</div>;
  }

  if (!user) {
    return (
      <div className="shell py-14">
        <div className="card mx-auto max-w-md p-8 text-center">
          <h1 className="text-lg font-black text-ink">برای تکمیل خرید وارد شوید</h1>
          <p className="mt-2 text-xs leading-6 text-muted">
            برای ثبت سفارش و پیگیری آن، ابتدا وارد حساب کاربری خود شوید.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Link href="/login" className="btn-primary text-xs">
              ورود به حساب
            </Link>
            <Link href="/register" className="btn-ghost text-xs">
              ثبت‌نام
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="shell py-14">
        <div className="card mx-auto max-w-md p-8 text-center">
          <h1 className="text-lg font-black text-ink">سبد خرید خالی است</h1>
          <Link href="/shop" className="btn-primary mt-4 text-xs">
            مشاهده محصولات
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="shell py-6">
      <h1 className="mb-5 text-xl font-black text-ink">تکمیل سفارش</h1>

      <form onSubmit={submit} className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="card p-4 sm:p-6">
          <h2 className="text-sm font-extrabold text-ink">اطلاعات گیرنده</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-muted">
              نام و نام خانوادگی
              <input required value={form.name} onChange={update('name')} className="field mt-1.5" placeholder="مثلاً سارا محمدی" />
            </label>
            <label className="text-xs font-bold text-muted">
              شماره موبایل
              <input
                required
                value={form.phone}
                onChange={update('phone')}
                inputMode="tel"
                className="field mt-1.5"
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              />
            </label>
            <label className="text-xs font-bold text-muted">
              شهر
              <input required value={form.city} onChange={update('city')} className="field mt-1.5" placeholder="تهران" />
            </label>
            <label className="text-xs font-bold text-muted">
              کد پستی
              <input value={form.postalCode} onChange={update('postalCode')} className="field mt-1.5" placeholder="۱۹۹۷۸۴۵۶۷۸" />
            </label>
            <label className="text-xs font-bold text-muted sm:col-span-2">
              آدرس کامل
              <textarea
                required
                rows={3}
                value={form.address}
                onChange={update('address')}
                className="field mt-1.5 resize-none"
                placeholder="خیابان، کوچه، پلاک، واحد"
              />
            </label>
            <label className="text-xs font-bold text-muted sm:col-span-2">
              توضیحات سفارش (اختیاری)
              <input value={form.note} onChange={update('note')} className="field mt-1.5" placeholder="مثلاً تحویل بعد از ساعت ۱۷" />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap gap-3 rounded-xl bg-soft p-3.5 text-[11px] font-bold text-muted">
            <span className="flex items-center gap-1.5">
              <TruckIcon className="h-4 w-4 text-brand" /> ارسال سریع
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldIcon className="h-4 w-4 text-brand" /> پرداخت امن
            </span>
            <span className="flex items-center gap-1.5">
              <CheckIcon className="h-4 w-4 text-brand" /> ضمانت بازگشت
            </span>
          </div>

          {error ? <p className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-600">{error}</p> : null}
        </div>

        <aside className="card h-fit p-4 sm:p-5">
          <h2 className="text-sm font-extrabold text-ink">سفارش شما</h2>
          <ul className="mt-3 space-y-2.5">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-2">
                <img src={item.image} alt={item.name} className="h-11 w-11 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="clamp-2 text-[11px] font-bold leading-5 text-ink">{item.name}</p>
                  <p className="text-[10px] text-muted">
                    {toFa(item.qty)} × {money(item.price)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2.5 border-t border-slate-100 pt-3 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-muted">جمع کالاها</dt>
              <dd className="font-bold text-ink">{money(subtotal)} تومان</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">ارسال</dt>
              <dd className="font-bold text-ink">{shipping === 0 ? 'رایگان' : `${money(shipping)} تومان`}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
              <dt className="font-extrabold text-ink">پرداخت نهایی</dt>
              <dd className="font-black text-brand">{money(total)} تومان</dd>
            </div>
          </dl>

          <button type="submit" disabled={submitting} className="btn-primary mt-4 w-full disabled:opacity-70">
            {submitting ? 'در حال ثبت…' : 'ثبت سفارش'}
          </button>
          <p className="mt-2 text-center text-[10px] text-muted">پرداخت در محل یا هماهنگی تلفنی پس از ثبت سفارش</p>
        </aside>
      </form>
    </div>
  );
}
