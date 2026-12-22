import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, PackageSearch, RefreshCcw } from 'lucide-react';
import { api } from '../../lib/api.js';
import { formatPrice, formatDate, toPersianDigits } from '../../lib/format.js';
import { useDocumentTitle } from '../../hooks/useReveal.js';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';

export const STATUS_BADGES = {
  pending: 'border-amber-200 bg-amber-50 text-amber-700',
  confirmed: 'border-blue-200 bg-blue-50 text-blue-700',
  processing: 'border-blue-200 bg-blue-50 text-blue-700',
  shipped: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  delivered: 'border-lime/50 bg-lime-soft text-lime-dark',
  cancelled: 'border-red-200 bg-red-50 text-red-600',
};

export function StatusBadge({ status, label }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
        STATUS_BADGES[status] || 'border-line bg-offwhite text-muted'
      }`}
    >
      {label || status}
    </span>
  );
}

export default function Orders() {
  useDocumentTitle('سفارش‌های من');

  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    api('/account/orders')
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setOrders(list);
        setError('');
      })
      .catch((err) => setError(err.message || 'خطا در دریافت سفارش‌ها.'));

  useEffect(() => {
    load();
  }, []);

  if (error) {
    return (
      <EmptyState
        icon={RefreshCcw}
        title="خطا در دریافت سفارش‌ها"
        description={error}
        action={
          <button type="button" onClick={load} className="btn-outline">
            تلاش مجدد
          </button>
        }
      />
    );
  }

  if (!orders) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  if (!orders.length) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="هنوز سفارشی ثبت نکرده‌اید"
        description="اولین سفارش خود را ثبت کنید و از تخفیف‌های ویژه STRIDE بهره‌مند شوید."
        action={
          <Link to="/products" className="btn-primary">
            مشاهده محصولات
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-[15px] font-bold text-ink">
        سفارش‌ها <span className="text-[12px] font-normal text-muted">({toPersianDigits(orders.length)})</span>
      </h2>
      {orders.map((order) => (
        <article key={order.id} className="card p-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="min-w-[140px]">
              <p className="text-[11px] text-muted">شماره سفارش</p>
              <p dir="ltr" className="mt-0.5 text-[13.5px] font-bold text-ink">
                {order.number}
              </p>
            </div>
            <div className="min-w-[120px]">
              <p className="text-[11px] text-muted">تاریخ ثبت</p>
              <p className="mt-0.5 text-[13px] text-ink">{formatDate(order.createdAt)}</p>
            </div>
            <div className="min-w-[100px]">
              <p className="text-[11px] text-muted">وضعیت</p>
              <div className="mt-1">
                <StatusBadge status={order.status} label={order.statusLabel} />
              </div>
            </div>
            <div className="min-w-[80px]">
              <p className="text-[11px] text-muted">اقلام</p>
              <p className="mt-0.5 text-[13px] text-ink">{toPersianDigits(order.items?.length || 0)} کالا</p>
            </div>
            <div className="ms-auto flex flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
              <div className="text-end">
                <p className="text-[11px] text-muted">مبلغ کل</p>
                <p className="mt-0.5 text-[14px] font-extrabold text-ink">{formatPrice(order.total)}</p>
              </div>
              <Link
                to={`/account/orders/${order.id}`}
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-line bg-white px-4 py-2 text-[12px] font-semibold text-ink transition-colors hover:border-ink"
              >
                جزئیات سفارش
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
