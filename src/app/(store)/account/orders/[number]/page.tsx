import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { AccountShell } from '@/components/account/AccountShell';
import { ORDER_STATUS, PAYMENT_STATUS } from '@/lib/constants';
import { formatDateTime, formatPrice, toFa } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function OrderDetailPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/account/login?next=/account/orders/${number}`);

  const order = await prisma.order.findUnique({ where: { number }, include: { items: true } });
  if (!order || (order.userId && order.userId !== user.id && user.role !== 'ADMIN')) notFound();

  const status = ORDER_STATUS[order.status] || ORDER_STATUS.PENDING;

  return (
    <AccountShell title={`سفارش ${order.number}`} active="/account/orders" userName={user.name}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-4 border border-line bg-cream-50 px-5 py-4 text-[11.5px]">
          <span className="text-muted">تاریخ ثبت: {formatDateTime(order.createdAt)}</span>
          <span className={`border px-2 py-0.5 text-[10.5px] ${status.tone}`}>{status.label}</span>
          <span className="text-muted">وضعیت پرداخت: {PAYMENT_STATUS[order.paymentStatus]}</span>
        </div>

        <div className="border border-line">
          <ul className="divide-y divide-line">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 p-4">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.name} className="h-16 w-16 object-cover" />
                ) : null}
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
                <dt>تخفیف {order.couponCode ? `(${order.couponCode})` : ''}</dt>
                <dd>− {formatPrice(order.discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-muted">ارسال</dt>
              <dd className="text-ink">{order.shippingCost === 0 ? 'رایگان' : formatPrice(order.shippingCost)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-[14px] font-semibold">
              <dt className="text-ink">مبلغ کل</dt>
              <dd className="text-ink">{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </div>

        <div className="border border-line p-5 text-[12px] leading-7 text-muted">
          <p className="mb-1 font-medium text-ink">آدرس تحویل</p>
          {order.customerName} — {order.province}، {order.city}
          <br />
          {order.address}
          <br />
          کد پستی: {toFa(order.postalCode)} · تلفن: {toFa(order.phone)}
        </div>

        <Link href="/account/orders" className="inline-block text-[12px] text-muted underline underline-offset-4 hover:text-ink">
          بازگشت به لیست سفارش‌ها
        </Link>
      </div>
    </AccountShell>
  );
}
