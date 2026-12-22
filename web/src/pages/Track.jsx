import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Check, PackageSearch, Truck, XCircle } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState.jsx';
import { api } from '../lib/api.js';
import { formatDate, formatPrice, toEnglishDigits, toPersianDigits } from '../lib/format.js';

const TIMELINE_STEPS = [
  { key: 'pending', label: 'در انتظار تأیید' },
  { key: 'confirmed', label: 'تأیید شده' },
  { key: 'processing', label: 'در حال آماده‌سازی' },
  { key: 'shipped', label: 'ارسال شده' },
  { key: 'delivered', label: 'تحویل شده' },
];

const STATUS_STYLES = {
  pending: 'bg-cloud text-ink',
  confirmed: 'bg-lime/25 text-lime-dark',
  processing: 'bg-lime/25 text-lime-dark',
  shipped: 'bg-lime/25 text-lime-dark',
  delivered: 'bg-lime/25 text-lime-dark',
  cancelled: 'bg-red-50 text-red-500',
};

function StatusTimeline({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-2.5 rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-[12.5px] font-semibold text-red-500">
        <XCircle className="h-4 w-4 shrink-0" strokeWidth={1.8} />
        این سفارش لغو شده است. در صورت نیاز با پشتیبانی تماس بگیرید.
      </div>
    );
  }

  const currentIndex = TIMELINE_STEPS.findIndex((step) => step.key === status);

  return (
    <ol className="grid grid-cols-5" aria-label="مراحل سفارش">
      {TIMELINE_STEPS.map((step, index) => {
        const done = index < currentIndex;
        const current = index === currentIndex;
        const reached = done || current;
        return (
          <li key={step.key} className="relative flex flex-col items-center px-0.5 text-center">
            {index > 0 ? (
              <span
                aria-hidden="true"
                className={`absolute end-1/2 top-2.5 h-0.5 w-full ${done ? 'bg-lime' : 'bg-line'}`}
              />
            ) : null}
            <span
              aria-hidden="true"
              className={`relative z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                reached ? 'border-lime bg-lime text-ink' : 'border-line bg-cloud text-transparent'
              }`}
            >
              {done ? <Check className="h-3 w-3" strokeWidth={3} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
            </span>
            <span
              className={`mt-1.5 text-[9.5px] leading-4 sm:text-[10.5px] ${current ? 'font-bold text-ink' : reached ? 'font-medium text-ink' : 'text-muted'}`}
            >
              {step.label}
              {current ? <span className="sr-only"> (مرحله فعلی)</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function Track() {
  const [form, setForm] = useState({ number: '', phone: '' });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const number = toEnglishDigits(form.number).replace(/\s/g, '');
      const data = await api('/orders/track', {
        method: 'POST',
        body: {
          number: number.trim().toUpperCase(),
          phone: toEnglishDigits(form.phone).replace(/\D/g, ''),
        },
      });
      setOrder(data);
    } catch (err) {
      setOrder(null);
      setError(err.message || 'سفارشی با این اطلاعات پیدا نشد.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container-x py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <header className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-offwhite text-muted">
            <PackageSearch className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <h1 className="section-title">پیگیری سفارش</h1>
          <p className="mt-2 text-[12.5px] leading-6 text-muted">
            شماره سفارش و شماره موبایلی که هنگام خرید وارد کرده‌اید را برای مشاهده وضعیت سفارش وارد کنید.
          </p>
        </header>

        <form onSubmit={submit} noValidate className="card mt-6 grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
          <div>
            <label htmlFor="track-number" className="label">
              شماره سفارش
            </label>
            <input
              id="track-number"
              type="text"
              dir="ltr"
              value={form.number}
              onChange={(e) => setForm((prev) => ({ ...prev, number: e.target.value }))}
              placeholder="ST-1005"
              className="field text-start"
              autoComplete="off"
              required
            />
          </div>
          <div>
            <label htmlFor="track-phone" className="label">
              شماره موبایل
            </label>
            <input
              id="track-phone"
              type="tel"
              inputMode="tel"
              dir="ltr"
              value={form.phone}
              onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              className="field text-start"
              autoComplete="tel"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary w-full sm:w-auto" disabled={loading}>
              {loading ? 'در حال جستجو...' : 'پیگیری سفارش'}
            </button>
          </div>
        </form>

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-[12.5px] leading-6 text-red-600"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
            <p>{error}</p>
          </div>
        ) : null}

        {!order && !error ? (
          <div className="mt-4">
            <EmptyState
              icon={Truck}
              title="هنوز سفارشی جستجو نشده است"
              description="شماره سفارش را مانند ST-1005 همراه با شماره موبایل خود وارد کنید تا وضعیت و جزئیات سفارش نمایش داده شود."
              action={
                <Link to="/products" className="btn-outline">
                  مشاهده محصولات
                </Link>
              }
            />
          </div>
        ) : null}

        {order ? (
          <section aria-label={`جزئیات سفارش ${order.number}`} className="mt-4 space-y-4">
            <div className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[14px] font-bold text-ink">
                    سفارش{' '}
                    <span dir="ltr" className="font-extrabold">
                      {toPersianDigits(order.number)}
                    </span>
                  </h2>
                  <p className="mt-1 text-[11.5px] text-muted">تاریخ ثبت: {formatDate(order.createdAt)}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${STATUS_STYLES[order.status] || 'bg-cloud text-ink'}`}
                >
                  {order.statusLabel}
                </span>
              </div>

              <div className="mt-5 border-t border-line pt-5">
                <StatusTimeline status={order.status} />
              </div>

              {order.trackingCode ? (
                <p className="mt-4 rounded-[6px] bg-offwhite px-3 py-2 text-[12px] text-muted">
                  کد رهگیری پستی: <span className="font-bold text-ink">{toPersianDigits(order.trackingCode)}</span>
                </p>
              ) : null}
            </div>

            <div className="card p-4 sm:p-5">
              <h3 className="mb-3 text-[13.5px] font-bold text-ink">اقلام سفارش</h3>
              <ul className="divide-y divide-line border-y border-line">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-3">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt=""
                        loading="lazy"
                        className="h-14 w-11 shrink-0 rounded-[6px] bg-cloud object-cover"
                      />
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-ink">{item.name}</p>
                      <p className="mt-0.5 text-[10.5px] text-muted">
                        {item.size ? `سایز: ${item.size}` : null}
                        {item.size && item.color ? ' · ' : null}
                        {item.color ? `رنگ: ${item.color}` : null}
                        {' · '}
                        تعداد: {toPersianDigits(item.qty)}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11.5px] font-bold text-ink">
                      {formatPrice(item.unitPrice * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 text-[12.5px]">
                <div className="flex items-center justify-between">
                  <dt className="text-muted">جمع سبد خرید</dt>
                  <dd className="font-semibold text-ink">{formatPrice(order.subtotal)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted">تخفیف</dt>
                  <dd className={`font-semibold ${order.discount ? 'text-lime-dark' : 'text-ink'}`}>
                    {order.discount ? `−${formatPrice(order.discount)}` : formatPrice(0)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted">هزینه ارسال</dt>
                  <dd className="font-semibold text-ink">
                    {order.shipping === 0 ? <span className="text-lime-dark">رایگان</span> : formatPrice(order.shipping)}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-line pt-2.5">
                  <dt className="font-bold text-ink">مبلغ کل</dt>
                  <dd className="text-[14.5px] font-extrabold text-ink">{formatPrice(order.total)}</dd>
                </div>
              </dl>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
