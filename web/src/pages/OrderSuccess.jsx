import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, MapPin, Package, Truck } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { api } from '../lib/api.js';
import { formatDate, formatPrice, toPersianDigits } from '../lib/format.js';

const FREE_SHIPPING_LABEL = 'رایگان';

const deliveryLabel = (method) => (method === 'express' ? 'ارسال سریع (۲۴ ساعته)' : 'ارسال استاندارد (۱ تا ۳ روز کاری)');

export default function OrderSuccess() {
  const { number } = useParams();
  const location = useLocation();
  const navigateState = location.state?.order;

  const [order, setOrder] = useState(navigateState?.number === number ? navigateState : null);
  const [loading, setLoading] = useState(!order);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    api(`/orders/${encodeURIComponent(number)}`)
      .then((data) => {
        if (alive) setOrder(data);
      })
      .catch((err) => {
        if (alive) setError(err);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [number]);

  if (loading && !order) {
    return (
      <main className="container-x py-10 sm:py-14">
        <div className="mx-auto max-w-3xl">
          <Skeleton className="mx-auto h-6 w-56" />
          <Skeleton className="mx-auto mt-3 h-4 w-40" />
          <Skeleton className="mt-8 h-32 w-full rounded-lg" />
          <Skeleton className="mt-4 h-48 w-full rounded-lg" />
          <Skeleton className="mt-4 h-32 w-full rounded-lg" />
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="container-x py-10 sm:py-14">
        <h1 className="section-title mb-6">سفارش</h1>
        <EmptyState
          icon={AlertCircle}
          title="سفارش یافت نشد"
          description={error?.message || 'سفارشی با این شماره پیدا نشد. شماره سفارش را بررسی کنید.'}
          action={
            <div className="flex gap-2">
              <Link to="/track" className="btn-primary">
                پیگیری سفارش
              </Link>
              <Link to="/products" className="btn-outline">
                ادامه خرید
              </Link>
            </div>
          }
        />
      </main>
    );
  }

  return (
    <main className="container-x py-8 sm:py-10">
      <div className="mx-auto max-w-3xl">
        {/* Success header */}
        <header className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-lime/25 text-lime-dark">
            <CheckCircle2 className="h-7 w-7" strokeWidth={1.8} />
          </div>
          <h1 className="section-title">سفارش شما ثبت شد</h1>
          <p className="mt-2 text-[13px] text-muted">
            شماره سفارش:{' '}
            <span className="font-extrabold text-ink" dir="ltr">
              {toPersianDigits(order.number)}
            </span>
          </p>
          <p className="mt-1 text-[11.5px] text-muted">تاریخ ثبت: {formatDate(order.createdAt)}</p>
        </header>

        {/* Demo-mode notice */}
        <div
          role="note"
          className="mt-6 flex items-start gap-2.5 rounded-[6px] border border-amber-200 bg-amber-50 px-4 py-3 text-[12px] leading-6 text-amber-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
          <p>
            این سفارش در حالت آزمایشی ثبت شده است؛ درگاه پرداخت آنلاین هنوز متصل نیست و هیچ پرداختی انجام نشده است.
          </p>
        </div>

        {/* Status */}
        <section aria-labelledby="order-status-heading" className="card mt-6 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="order-status-heading" className="flex items-center gap-2 text-[14px] font-bold text-ink">
              <Package className="h-4 w-4" strokeWidth={1.7} />
              وضعیت سفارش
            </h2>
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                order.status === 'cancelled' ? 'bg-red-50 text-red-500' : 'bg-lime/25 text-lime-dark'
              }`}
            >
              {order.statusLabel}
            </span>
          </div>
          {order.trackingCode ? (
            <p className="mt-3 rounded-[6px] bg-offwhite px-3 py-2 text-[12px] text-muted">
              کد رهگیری پستی: <span className="font-bold text-ink">{toPersianDigits(order.trackingCode)}</span>
            </p>
          ) : null}
          <p className="mt-3 text-[12px] leading-6 text-muted">
            روش ارسال: <span className="font-semibold text-ink">{deliveryLabel(order.deliveryMethod)}</span>
          </p>
        </section>

        {/* Delivery address */}
        <section aria-labelledby="address-heading" className="card mt-4 p-4 sm:p-5">
          <h2 id="address-heading" className="mb-3 flex items-center gap-2 text-[14px] font-bold text-ink">
            <MapPin className="h-4 w-4" strokeWidth={1.7} />
            آدرس تحویل
          </h2>
          <address className="text-[12.5px] not-italic leading-7 text-muted">
            <span className="font-semibold text-ink">{order.fullName}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span dir="ltr">{toPersianDigits(order.phone)}</span>
            <br />
            {order.province}، {order.city}، {order.address}
            {order.postalCode ? (
              <>
                <br />
                کد پستی: {toPersianDigits(order.postalCode)}
              </>
            ) : null}
            {order.notes ? (
              <>
                <br />
                توضیحات: {order.notes}
              </>
            ) : null}
          </address>
        </section>

        {/* Items */}
        <section aria-labelledby="items-heading" className="card mt-4 p-4 sm:p-5">
          <h2 id="items-heading" className="mb-3 text-[14px] font-bold text-ink">
            اقلام سفارش
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-start text-[12px]">
              <caption className="sr-only">اقلام سفارش {order.number}</caption>
              <thead>
                <tr className="border-b border-line text-[11px] text-muted">
                  <th scope="col" className="py-2 text-start font-medium">
                    محصول
                  </th>
                  <th scope="col" className="py-2 text-start font-medium">
                    مشخصات
                  </th>
                  <th scope="col" className="py-2 text-center font-medium">
                    تعداد
                  </th>
                  <th scope="col" className="py-2 text-end font-medium">
                    قیمت کل
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pe-3">
                      <div className="flex items-center gap-2.5">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt=""
                            loading="lazy"
                            className="h-12 w-10 shrink-0 rounded-[6px] bg-cloud object-cover"
                          />
                        ) : null}
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{item.name}</p>
                          {item.brand ? <p className="mt-0.5 text-[10.5px] text-muted">{item.brand}</p> : null}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pe-3 text-[11px] text-muted">
                      {item.size ? `سایز: ${item.size}` : null}
                      {item.size && item.color ? ' · ' : null}
                      {item.color ? `رنگ: ${item.color}` : null}
                      <br />
                      <span dir="ltr">{formatPrice(item.unitPrice)}</span>
                    </td>
                    <td className="py-3 text-center tabular-nums text-muted">{toPersianDigits(item.qty)}</td>
                    <td className="py-3 text-end font-bold text-ink">{formatPrice(item.unitPrice * item.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-[13px]">
            <div className="flex items-center justify-between">
              <dt className="text-muted">جمع سبد خرید</dt>
              <dd className="font-semibold text-ink">{formatPrice(order.subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">
                تخفیف{order.couponCode ? ` (${order.couponCode})` : ''}
              </dt>
              <dd className={`font-semibold ${order.discount ? 'text-lime-dark' : 'text-ink'}`}>
                {order.discount ? `−${formatPrice(order.discount)}` : formatPrice(0)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="flex items-center gap-1.5 text-muted">
                <Truck className="h-3.5 w-3.5" strokeWidth={1.7} />
                هزینه ارسال
              </dt>
              <dd className="font-semibold text-ink">
                {order.shipping === 0 ? <span className="text-lime-dark">{FREE_SHIPPING_LABEL}</span> : formatPrice(order.shipping)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3">
              <dt className="text-[13.5px] font-bold text-ink">مبلغ قابل پرداخت</dt>
              <dd className="text-[16px] font-extrabold text-ink">{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </section>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link to="/track" className="btn-primary">
            پیگیری سفارش
          </Link>
          <Link to="/products" className="btn-outline">
            ادامه خرید
          </Link>
        </div>
      </div>
    </main>
  );
}
