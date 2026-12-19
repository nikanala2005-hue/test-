import { prisma } from '@/lib/prisma';
import { formatDate, formatNumber, formatPrice, toFa } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    where: { role: 'CUSTOMER' },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      orders: { select: { total: true, paymentStatus: true } },
    },
  });

  const rows = customers.map((c) => ({
    ...c,
    orderCount: c.orders.length,
    totalSpent: c.orders
      .filter((o) => o.paymentStatus === 'PAID')
      .reduce((sum, o) => sum + o.total, 0),
  }));

  return (
    <div className="mx-auto max-w-6xl">
      <p className="eyebrow">فروشگاه</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink">مشتریان</h1>
      <p className="mt-1.5 text-[12px] text-muted">
        {formatNumber(rows.length)} مشتری ثبت‌نام‌شده — مجموع خرید بر اساس سفارش‌های پرداخت‌شده.
      </p>

      <div className="mt-6 overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[720px] text-right text-[13px]">
          <thead>
            <tr className="border-b border-line bg-cream-50 text-[11px] text-muted">
              <th className="px-4 py-3 font-medium">نام</th>
              <th className="px-4 py-3 font-medium">ایمیل</th>
              <th className="px-4 py-3 font-medium">تلفن</th>
              <th className="px-4 py-3 font-medium">تاریخ عضویت</th>
              <th className="px-4 py-3 font-medium">تعداد سفارش</th>
              <th className="px-4 py-3 font-medium">مجموع خرید</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[12px] text-muted">
                  مشتری‌ای ثبت نشده است.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-b border-line/70 last:border-0">
                  <td className="px-4 py-3 font-medium text-ink">{row.name}</td>
                  <td className="px-4 py-3 text-[12px] text-muted" dir="ltr">
                    {row.email}
                  </td>
                  <td className="px-4 py-3 text-[12px] text-ink">
                    {row.phone ? toFa(row.phone) : '—'}
                  </td>
                  <td className="px-4 py-3 text-[12px] text-muted whitespace-nowrap">
                    {formatDate(row.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-ink">{formatNumber(row.orderCount)}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink">{formatPrice(row.totalSpent)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}