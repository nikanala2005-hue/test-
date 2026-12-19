import Link from 'next/link';
import { Search } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatDateTime, formatPrice, toFa } from '@/lib/format';
import { ORDER_STATUS, PAYMENT_STATUS } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? '').trim();

  const orders = await prisma.order.findMany({
    where: query
      ? {
          OR: [
            { number: { contains: query } },
            { email: { contains: query } },
            { customerName: { contains: query } },
          ],
        }
      : undefined,
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="mx-auto max-w-6xl">
      <p className="eyebrow">فروشگاه</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink">سفارش‌ها</h1>

      <form method="GET" className="mt-6 flex max-w-md items-stretch gap-0">
        <div className="relative flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="جست‌وجو بر اساس شماره سفارش یا ایمیل…"
            className="field !pr-10"
          />
        </div>
        <button type="submit" className="btn-outline !px-5 !py-3">
          جست‌وجو
        </button>
      </form>

      <div className="mt-6 overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[820px] text-right text-[13px]">
          <thead>
            <tr className="border-b border-line bg-cream-50 text-[11px] text-muted">
              <th className="px-4 py-3 font-medium">شماره سفارش</th>
              <th className="px-4 py-3 font-medium">مشتری</th>
              <th className="px-4 py-3 font-medium">تاریخ</th>
              <th className="px-4 py-3 font-medium">مبلغ کل</th>
              <th className="px-4 py-3 font-medium">پرداخت</th>
              <th className="px-4 py-3 font-medium">وضعیت</th>
              <th className="px-4 py-3 font-medium">جزئیات</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[12px] text-muted">
                  سفارشی یافت نشد.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="border-b border-line/70 last:border-0">
                  <td className="px-4 py-3">
                    <span className="font-medium text-ink" dir="ltr">
                      {toFa(order.number)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-ink">{order.customerName}</span>
                    <span className="block text-[11px] text-muted" dir="ltr">
                      {order.email}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[12px] text-muted whitespace-nowrap">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink">{formatPrice(order.total)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block border px-2 py-1 text-[10.5px] ${
                        order.paymentStatus === 'PAID'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : order.paymentStatus === 'REFUNDED'
                            ? 'border-rose-200 bg-rose-50 text-rose-800'
                            : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {PAYMENT_STATUS[order.paymentStatus] ?? order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block border px-2 py-1 text-[10.5px] ${
                        ORDER_STATUS[order.status]?.tone ?? 'border-line bg-cream-100 text-muted'
                      }`}
                    >
                      {ORDER_STATUS[order.status]?.label ?? order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-[12px] text-ink underline-offset-4 hover:underline"
                    >
                      مشاهده
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}