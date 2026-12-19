import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatDateTime, formatNumber, formatPrice, toFa } from '@/lib/format';
import { ORDER_STATUS, PAYMENT_STATUS, SHIPPING_METHODS } from '@/lib/constants';
import { OrderStatusForm } from '@/components/admin/OrderStatusForm';

export const dynamic = 'force-dynamic';

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, user: true },
  });

  if (!order) notFound();

  const shipping = SHIPPING_METHODS.find((m) => m.id === order.shippingMethod);

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        href="/admin/orders"
        className="link-underline inline-flex items-center gap-1.5 text-[12px] text-muted hover:text-ink"
      >
        <ArrowRight size={14} />
        بازگشت به سفارش‌ها
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">سفارش</p>
          <h1 className="mt-2 text-2xl font-semibold text-ink">
            <span dir="ltr">{toFa(order.number)}</span>
          </h1>
          <p className="mt-1.5 text-[12px] text-muted">{formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-block border px-2.5 py-1.5 text-[11px] ${
              ORDER_STATUS[order.status]?.tone ?? 'border-line bg-cream-100 text-muted'
            }`}
          >
            {ORDER_STATUS[order.status]?.label ?? order.status}
          </span>
          <span className="inline-block border border-line bg-cream-100 px-2.5 py-1.5 text-[11px] text-muted">
            {PAYMENT_STATUS[order.paymentStatus] ?? order.paymentStatus}
          </span>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-8 lg:col-span-2">
          {/* اطلاعات مشتری و ارسال */}
          <section className="grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2">
            <div className="bg-white p-5">
              <h2 className="text-[13px] font-semibold text-ink">مشتری</h2>
              <dl className="mt-3 flex flex-col gap-2 text-[12.5px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">نام</dt>
                  <dd className="text-ink">{order.customerName}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">ایمیل</dt>
                  <dd className="text-ink" dir="ltr">{order.email}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">تلفن</dt>
                  <dd className="text-ink">{toFa(order.phone)}</dd>
                </div>
                {order.user ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">حساب کاربری</dt>
                    <dd className="text-ink">ثبت‌نام‌شده</dd>
                  </div>
                ) : (
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">حساب کاربری</dt>
                    <dd className="text-muted">مهمان</dd>
                  </div>
                )}
              </dl>
            </div>
            <div className="bg-white p-5">
              <h2 className="text-[13px] font-semibold text-ink">آدرس ارسال</h2>
              <dl className="mt-3 flex flex-col gap-2 text-[12.5px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">استان</dt>
                  <dd className="text-ink">{order.province}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">شهر</dt>
                  <dd className="text-ink">{order.city}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">کد پستی</dt>
                  <dd className="text-ink">{toFa(order.postalCode)}</dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="text-muted">نشانی</dt>
                  <dd className="text-ink leading-6">{order.address}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">روش ارسال</dt>
                  <dd className="text-ink">{shipping?.title ?? order.shippingMethod}</dd>
                </div>
                {order.note ? (
                  <div className="flex flex-col gap-1 border-t border-line pt-2">
                    <dt className="text-muted">یادداشت مشتری</dt>
                    <dd className="text-ink leading-6">{order.note}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
          </section>

          {/* اقلام سفارش */}
          <section>
            <h2 className="text-[15px] font-semibold text-ink">اقلام سفارش</h2>
            <div className="mt-4 overflow-x-auto border border-line bg-white">
              <table className="w-full min-w-[560px] text-right text-[13px]">
                <thead>
                  <tr className="border-b border-line bg-cream-50 text-[11px] text-muted">
                    <th className="px-4 py-3 font-medium">تصویر</th>
                    <th className="px-4 py-3 font-medium">محصول</th>
                    <th className="px-4 py-3 font-medium">رنگ / سایز</th>
                    <th className="px-4 py-3 font-medium">قیمت واحد</th>
                    <th className="px-4 py-3 font-medium">تعداد</th>
                    <th className="px-4 py-3 font-medium">جمع</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id} className="border-b border-line/70 last:border-0">
                      <td className="px-4 py-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image || '/images/products/bag-01.jpg'}
                          alt={item.name}
                          className="h-12 w-12 border border-line object-cover"
                        />
                      </td>
                      <td className="px-4 py-3">
                        {item.productId ? (
                          <Link
                            href={`/product/${item.productId}`}
                            className="font-medium text-ink hover:underline"
                          >
                            {item.name}
                          </Link>
                        ) : (
                          <span className="font-medium text-ink">{item.name}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[12px] text-muted">
                        {[item.color, item.size].filter(Boolean).join(' / ') || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-ink">{formatPrice(item.unitPrice)}</td>
                      <td className="px-4 py-3 text-ink">{formatNumber(item.quantity)}</td>
                      <td className="px-4 py-3 whitespace-nowrap font-medium text-ink">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* ستون کناری */}
        <div className="flex flex-col gap-8">
          {/* جمع سفارش */}
          <section className="border border-line bg-white p-5">
            <h2 className="text-[13px] font-semibold text-ink">جمع سفارش</h2>
            <dl className="mt-4 flex flex-col gap-2.5 text-[12.5px]">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">جمع کالاها</dt>
                <dd className="text-ink">{formatPrice(order.subtotal)}</dd>
              </div>
              {order.discount > 0 ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">تخفیف {order.couponCode ? `(${toFa(order.couponCode)})` : ''}</dt>
                  <dd className="text-emerald-800">− {formatPrice(order.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4">
                <dt className="text-muted">هزینه ارسال</dt>
                <dd className="text-ink">{formatPrice(order.shippingCost)}</dd>
              </div>
              <div className="mt-1 flex justify-between gap-4 border-t border-line pt-3">
                <dt className="font-medium text-ink">مبلغ نهایی</dt>
                <dd className="text-[14px] font-semibold text-ink">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>

          {/* تغییر وضعیت */}
          <section className="border border-line bg-white p-5">
            <h2 className="text-[13px] font-semibold text-ink">تغییر وضعیت</h2>
            <div className="mt-4">
              <OrderStatusForm
                orderId={order.id}
                status={order.status}
                paymentStatus={order.paymentStatus}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}