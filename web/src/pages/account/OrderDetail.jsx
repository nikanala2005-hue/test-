import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CreditCard, Info, MapPin, PackageSearch, RefreshCcw, Truck } from 'lucide-react';
import { api } from '../../lib/api.js';
import { formatPrice, formatDate, formatDateTime, toPersianDigits } from '../../lib/format.js';
import { useDocumentTitle } from '../../hooks/useReveal.js';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { StatusBadge } from './Orders.jsx';

const PAYMENT_BADGES = {
  paid: { label: 'پرداخت شده', className: 'border-lime/50 bg-lime-soft text-lime-dark' },
  pending: { label: 'در انتظار پرداخت', className: 'border-amber-200 bg-amber-50 text-amber-700' },
  unpaid: { label: 'پرداخت نشده', className: 'border-amber-200 bg-amber-50 text-amber-700' },
  failed: { label: 'پرداخت ناموفق', className: 'border-red-200 bg-red-50 text-red-600' },
};

const DELIVERY_LABELS = {
  standard: 'ارسال عادی',
  express: 'ارسال اکسپرس',
  post: 'پست',
  courier: 'پیک',
  pickup: 'تحویل حضوری',
};

function PaymentBadge({ status }) {
  const meta = PAYMENT_BADGES[status] || { label: status, className: 'border-line bg-offwhite text-muted' };
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.className}`}>
      {meta.label}
    </span>
  );
}

function Row({ label, value, strong, tone }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <span className="text-[12.5px] text-muted">{label}</span>
      <span className={`text-[13px] ${strong ? 'font-extrabold' : ''} ${tone === 'lime' ? 'text-lime-dark' : 'text-ink'}`}>
        {value}
      </span>
    </div>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  useDocumentTitle('جزئیات سفارش');

  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError('');
    api(`/account/orders/${id}`)
      .then((data) => setOrder(data))
      .catch((err) => setError(err.message || 'خطا در دریافت جزئیات سفارش.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-7 w-52" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="سفارش یافت نشد"
        description={error || 'ممکن است این سفارش حذف شده باشد یا به حساب شما تعلق نداشته باشد.'}
        action={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/account/orders" className="btn-outline">
              بازگشت به سفارش‌ها
            </Link>
            <button type="button" onClick={load} className="btn-ghost">
              <RefreshCcw className="h-4 w-4" strokeWidth={1.8} />
              تلاش مجدد
            </button>
          </div>
        }
      />
    );
  }

  const deliveryLabel = DELIVERY_LABELS[order.deliveryMethod] || order.deliveryMethod;

  return (
    <div className="space-y-5">
      <Link to="/account/orders" className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted transition-colors hover:text-ink">
        <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
        بازگشت به سفارش‌ها
      </Link>

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-extrabold text-ink">
            سفارش <span dir="ltr">{order.number}</span>
          </h2>
          <p className="mt-1 text-[12px] text-muted">ثبت شده در {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} label={order.statusLabel} />
          <PaymentBadge status={order.paymentStatus} />
        </div>
      </header>

      <div className="flex items-start gap-2.5 rounded-[6px] border border-line bg-offwhite px-4 py-3 text-[12.5px] leading-6 text-ink">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
        <span>
          پرداخت در این نسخه نمایشی است و هیچ مبلغی از حساب شما کسر نمی‌شود؛ ثبت سفارش صرفاً برای آزمایش فرایند خرید است.
        </span>
      </div>

      {order.trackingCode ? (
        <div className="flex flex-wrap items-center gap-3 rounded-[6px] border border-line bg-white px-4 py-3">
          <Truck className="h-4 w-4 shrink-0 text-ink" strokeWidth={1.8} />
          <span className="text-[12.5px] text-muted">کد رهگیری مرسوله:</span>
          <span dir="ltr" className="font-bold text-ink">
            {order.trackingCode}
          </span>
        </div>
      ) : null}

      <section className="card overflow-hidden" aria-label="اقلام سفارش">
        <div className="border-b border-line px-5 py-3.5">
          <h3 className="text-[14px] font-bold text-ink">اقلام سفارش</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-right text-[13px]">
            <thead>
              <tr className="border-b border-line bg-offwhite text-[11.5px] text-muted">
                <th scope="col" className="px-5 py-2.5 font-medium">محصول</th>
                <th scope="col" className="px-3 py-2.5 font-medium">تعداد</th>
                <th scope="col" className="px-3 py-2.5 font-medium">قیمت واحد</th>
                <th scope="col" className="px-5 py-2.5 font-medium">جمع</th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map((item, index) => (
                <tr key={item.id || index} className="border-b border-line last:border-0">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-12 shrink-0 overflow-hidden rounded-[5px] bg-cloud">
                        {item.image ? (
                          <img src={item.image} alt={item.name} loading="lazy" className="h-full w-full object-cover" />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-semibold text-ink">{item.name}</p>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {[item.brand, item.size ? `سایز ${toPersianDigits(item.size)}` : '', item.color].filter(Boolean).join(' • ')}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-[12.5px] text-ink">{toPersianDigits(item.qty)}</td>
                  <td className="px-3 py-3.5 text-[12.5px] text-ink">{formatPrice(item.unitPrice)}</td>
                  <td className="px-5 py-3.5 text-[12.5px] font-bold text-ink">{formatPrice(item.unitPrice * item.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5" aria-labelledby="order-address-title">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-ink" strokeWidth={1.8} />
            <h3 id="order-address-title" className="text-[14px] font-bold text-ink">
              نشانی و گیرنده
            </h3>
          </div>
          <dl className="mt-4 space-y-2 text-[12.5px] leading-6">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">گیرنده</dt>
              <dd className="font-medium text-ink">{order.fullName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">شماره تماس</dt>
              <dd dir="ltr" className="font-medium text-ink">
                {toPersianDigits(order.phone)}
              </dd>
            </div>
            {order.email ? (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">ایمیل</dt>
                <dd dir="ltr" className="font-medium text-ink">
                  {order.email}
                </dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-4">
              <dt className="text-muted">روش ارسال</dt>
              <dd className="font-medium text-ink">{deliveryLabel}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="shrink-0 text-muted">نشانی</dt>
              <dd className="text-left leading-6 text-ink">
                {order.province}، {order.city}، {order.address}
                {order.postalCode ? (
                  <>
                    <br />
                    <span className="text-muted">کد پستی: </span>
                    {toPersianDigits(order.postalCode)}
                  </>
                ) : null}
              </dd>
            </div>
            {order.notes ? (
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 text-muted">توضیحات</dt>
                <dd className="leading-6 text-ink">{order.notes}</dd>
              </div>
            ) : null}
          </dl>
        </section>

        <section className="card h-fit p-5" aria-labelledby="order-totals-title">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-ink" strokeWidth={1.8} />
            <h3 id="order-totals-title" className="text-[14px] font-bold text-ink">
              صورتحساب
            </h3>
          </div>
          <div className="mt-4 divide-y divide-line">
            <Row label="جمع کالاها" value={formatPrice(order.subtotal)} />
            {order.discount > 0 ? (
              <Row
                label={`تخفیف${order.couponCode ? ` (کد ${order.couponCode})` : ''}`}
                value={formatPrice(order.discount)}
                tone="lime"
              />
            ) : null}
            <Row label="هزینه ارسال" value={order.shipping > 0 ? formatPrice(order.shipping) : 'رایگان'} />
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <span className="text-[13px] font-bold text-ink">مبلغ نهایی</span>
            <span className="text-[16px] font-extrabold text-ink">{formatPrice(order.total)}</span>
          </div>
          <p className="mt-3 text-[11px] text-muted">
            وضعیت سفارش: {order.statusLabel} • تاریخ ثبت: {formatDate(order.createdAt)}
          </p>
        </section>
      </div>
    </div>
  );
}
