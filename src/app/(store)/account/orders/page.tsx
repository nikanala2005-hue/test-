import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { AccountShell } from '@/components/account/AccountShell';
import { ORDER_STATUS, PAYMENT_STATUS } from '@/lib/constants';
import { formatDateTime, formatPrice, toFa } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'سفارش‌های من' };

export default async function AccountOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/account/login?next=/account/orders');

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <AccountShell title="سفارش‌های من" active="/account/orders" userName={user.name}>
      {orders.length === 0 ? (
        <div className="border border-line py-16 text-center">
          <p className="text-[14px] font-medium text-ink">هنوز سفارشی ثبت نکرده‌اید</p>
          <Link href="/shop" className="btn-outline mt-6">
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const status = ORDER_STATUS[order.status] || ORDER_STATUS.PENDING;
            return (
              <li key={order.id} className="border border-line">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-cream-50 px-5 py-3">
                  <div className="flex flex-wrap items-center gap-4 text-[11.5px]">
                    <span className="font-medium text-ink" dir="ltr">
                      {order.number}
                    </span>
                    <span className="text-muted">{formatDateTime(order.createdAt)}</span>
                    <span className={`border px-2 py-0.5 text-[10.5px] ${status.tone}`}>{status.label}</span>
                    <span className="text-muted">{PAYMENT_STATUS[order.paymentStatus]}</span>
                  </div>
                  <Link href={`/account/orders/${order.number}`} className="text-[11.5px] text-ink underline underline-offset-4">
                    جزئیات سفارش
                  </Link>
                </div>
                <div className="flex flex-wrap items-center gap-3 px-5 py-4">
                  <div className="flex gap-2">
                    {order.items.slice(0, 4).map((item) =>
                      item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={item.id} src={item.image} alt={item.name} className="h-14 w-14 object-cover" />
                      ) : null
                    )}
                  </div>
                  <p className="text-[11.5px] text-muted">
                    {toFa(order.items.length)} قلم کالا · {order.customerName}
                  </p>
                  <p className="mr-auto text-[13px] font-semibold text-ink">{formatPrice(order.total)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AccountShell>
  );
}
