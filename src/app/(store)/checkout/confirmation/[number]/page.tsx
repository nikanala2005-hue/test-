import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, CircleDashed, Package } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatDateTime, formatPrice, toFa } from '@/lib/format';
import { ORDER_STATUS } from '@/lib/constants';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'سفارش ثبت شد' };

const TIMELINE = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export default async function ConfirmationPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const order = await prisma.order.findUnique({
    where: { number },
    include: { items: true },
  });

  if (!order) notFound();

  const currentIndex = TIMELINE.indexOf(order.status);
  const status = ORDER_STATUS[order.status] || ORDER_STATUS.PENDING;

  return (
    <div className="container-luxe py-14">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream-100">
            <Check size={26} className="text-ink-700" />
          </div>
          <h1 className="mt-6 text-[24px] font-semibold text-ink">سفارش شما ثبت شد</h1>
          <p className="mt-3 max-w-md text-[12.5px] leading-7 text-muted">
            از خرید شما سپاسگزاریم. شماره سفارش شما{' '}
            <span className="font-medium text-ink" dir="ltr">
              {order.number}
            </span>{' '}
            است. جزئیات سفارش به ایمیل شما ارسال خواهد شد.
          </p>
          <span className={`mt-4 border px-3 py-1 text-[11px] ${status.tone}`}>{status.label}</span>
          <p className="mt-4 max-w-md text-[11px] leading-6 text-muted">
            پرداخت آنلاین در حال راه‌اندازی است؛ سفارش شما با روش «پرداخت هنگام تحویل» ثبت شده است. تیم ماجوری برای
            هماهنگی ارسال با شما تماس می‌گیرد.
          </p>
        </div>

        <div className="mt-10 border border-line">
          <div className="grid gap-4 border-b border-line p-5 text-[12px] sm:grid-cols-2">
            <div>
              <p className="text-[11px] text-muted">تاریخ ثبت</p>
              <p className="mt-1 text-ink">{formatDateTime(order.createdAt)}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted">گیرنده</p>
              <p className="mt-1 text-ink">{order.customerName}</p>
              <p className="mt-0.5 text-muted" dir="ltr">
                {order.phone}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-[11px] text-muted">آدرس</p>
              <p className="mt-1 leading-6 text-ink">
                {order.province}، {order.city}، {order.address} — کد پستی {toFa(order.postalCode)}
              </p>
            </div>
          </div>

          <ul className="divide-y divide-line">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 p-4">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.name} className="h-16 w-16 object-cover" />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center bg-cream-100">
                    <Package size={18} className="text-muted" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="text-[12.5px] text-ink">{item.name}</p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {item.color}
                    {item.size ? ` · ${item.size}` : ''} · {toFa(item.quantity)} عدد
                  </p>
                </div>
                <p className="text-[12px] text-ink">{formatPrice(item.unitPrice * item.quantity)}</p>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 border-t border-line p-5 text-[12.5px]">
            <div className="flex justify-between">
              <dt className="text-muted">جمع کالاها</dt>
              <dd className="text-ink">{formatPrice(order.subtotal)}</dd>
            </div>
            {order.discount > 0 ? (
              <div className="flex justify-between text-emerald-700">
                <dt>تخفیف</dt>
                <dd>− {formatPrice(order.discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-muted">هزینه ارسال</dt>
              <dd className="text-ink">{order.shippingCost === 0 ? 'رایگان' : formatPrice(order.shippingCost)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-[14px] font-semibold">
              <dt className="text-ink">مبلغ کل</dt>
              <dd className="text-ink">{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-8">
          <p className="mb-4 text-[13px] font-medium text-ink">وضعیت سفارش</p>
          <ol className="flex items-center justify-between">
            {TIMELINE.map((step, i) => {
              const done = currentIndex >= i;
              return (
                <li key={step} className="flex flex-1 flex-col items-center text-center">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                      done ? 'border-ink bg-ink text-cream-100' : 'border-line text-muted'
                    }`}
                  >
                    {done ? <Check size={12} /> : <CircleDashed size={12} />}
                  </span>
                  <span className={`mt-2 text-[10.5px] ${done ? 'text-ink' : 'text-muted'}`}>
                    {ORDER_STATUS[step]?.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/shop" className="btn-primary">
            ادامه خرید
          </Link>
          <Link href="/account/orders" className="btn-outline">
            پیگیری سفارش‌ها
          </Link>
        </div>
      </div>
    </div>
  );
}
