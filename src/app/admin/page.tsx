import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatDate, formatNumber, formatPrice, toFa } from '@/lib/format';
import { ORDER_STATUS, PAYMENT_STATUS } from '@/lib/constants';

export const dynamic = 'force-dynamic';

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="border border-line bg-white px-5 py-5">
      <p className="eyebrow">{label}</p>
      <p className="mt-2.5 text-[22px] font-semibold leading-8 text-ink">{value}</p>
      {hint ? <p className="mt-1 text-[11px] text-muted">{hint}</p> : null}
    </div>
  );
}

export default async function AdminDashboardPage() {
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - 6);

  const [
    revenueAgg,
    orderCount,
    customerCount,
    productCount,
    subscriberCount,
    recentOrders,
    bestSellers,
    weekOrders,
  ] = await Promise.all([
    prisma.order.aggregate({ _sum: { total: true }, where: { paymentStatus: 'PAID' } }),
    prisma.order.count(),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.product.count(),
    prisma.newsletterSubscriber.count(),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: { items: { take: 1 } },
    }),
    prisma.product.findMany({
      orderBy: { soldCount: 'desc' },
      take: 5,
      include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 } },
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: since } },
      select: { total: true, paymentStatus: true, createdAt: true },
    }),
  ]);

  // نمودار میله‌ای ۷ روز گذشته
  const buckets = Array.from({ length: 7 }, (_, i) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - i));
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    const dayOrders = weekOrders.filter((o) => o.createdAt >= day && o.createdAt < next);
    return {
      date: day,
      total: dayOrders
        .filter((o) => o.paymentStatus === 'PAID')
        .reduce((sum, o) => sum + o.total, 0),
      count: dayOrders.length,
    };
  });
  const maxTotal = Math.max(...buckets.map((b) => b.total), 1);

  return (
    <div className="mx-auto max-w-6xl">
      <p className="eyebrow">پنل مدیریت</p>
      <h1 className="mt-2 text-2xl font-semibold text-ink">داشبورد</h1>

      {/* کارت‌های آماری */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="درآمد کل"
          value={formatPrice(revenueAgg._sum.total ?? 0)}
          hint="مجموع سفارش‌های پرداخت‌شده"
        />
        <StatCard label="سفارش‌ها" value={formatNumber(orderCount)} hint="تمام سفارش‌ها" />
        <StatCard label="مشتریان" value={formatNumber(customerCount)} hint="کاربران ثبت‌نام‌شده" />
        <StatCard label="محصولات" value={formatNumber(productCount)} hint="همه محصولات" />
        <StatCard label="خبرنامه" value={formatNumber(subscriberCount)} hint="مشترکان ایمیل" />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* سفارش‌های اخیر */}
        <section className="lg:col-span-2">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-semibold text-ink">سفارش‌های اخیر</h2>
            <Link href="/admin/orders" className="link-underline text-[12px] text-muted hover:text-ink">
              همه سفارش‌ها
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto border border-line bg-white">
            <table className="w-full min-w-[540px] text-right text-[13px]">
              <thead>
                <tr className="border-b border-line text-[11px] text-muted">
                  <th className="px-4 py-3 font-medium">شماره</th>
                  <th className="px-4 py-3 font-medium">مشتری</th>
                  <th className="px-4 py-3 font-medium">مبلغ</th>
                  <th className="px-4 py-3 font-medium">وضعیت</th>
                  <th className="px-4 py-3 font-medium">تاریخ</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[12px] text-muted">
                      هنوز سفارشی ثبت نشده است.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-line/70 last:border-0">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-medium text-ink hover:underline"
                        >
                          {toFa(order.number)}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-ink">{order.customerName}</td>
                      <td className="px-4 py-3 text-ink">{formatPrice(order.total)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block border px-2 py-1 text-[10.5px] ${
                            ORDER_STATUS[order.status]?.tone ?? 'bg-cream-100 text-muted border-line'
                          }`}
                        >
                          {ORDER_STATUS[order.status]?.label ?? order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[12px] text-muted">{formatDate(order.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="flex flex-col gap-8">
          {/* نمودار ۷ روز گذشته */}
          <section>
            <h2 className="text-lg font-semibold text-ink">فروش ۷ روز گذشته</h2>
            <div className="mt-4 border border-line bg-white p-5">
              <div className="flex h-44 items-end gap-2.5">
                {buckets.map((b) => {
                  const pct = b.total === 0 ? 0 : Math.max(6, Math.round((b.total / maxTotal) * 100));
                  const label = new Intl.DateTimeFormat('fa-IR', { weekday: 'short' }).format(b.date);
                  return (
                    <div key={b.date.toISOString()} className="flex flex-1 flex-col items-center gap-2">
                      <div className="flex h-full w-full items-end">
                        <div
                          className={`w-full transition-all ${
                            b.total === 0 ? 'bg-cream-200' : 'bg-ink-900'
                          }`}
                          style={{ height: `${b.total === 0 ? 3 : pct}%` }}
                          title={`${formatPrice(b.total)} — ${toFa(b.count)} سفارش`}
                        />
                      </div>
                      <span className="text-[10px] text-muted">{label}</span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 border-t border-line pt-3 text-[11px] text-muted">
                مجموع هفته:{' '}
                <span className="font-medium text-ink">
                  {formatPrice(buckets.reduce((s, b) => s + b.total, 0))}
                </span>
              </p>
            </div>
          </section>

          {/* پرفروش‌ترین‌ها */}
          <section>
            <h2 className="text-lg font-semibold text-ink">پرفروش‌ترین محصولات</h2>
            <div className="mt-4 divide-y divide-line border border-line bg-white">
              {bestSellers.length === 0 ? (
                <p className="px-5 py-8 text-center text-[12px] text-muted">محصولی ثبت نشده است.</p>
              ) : (
                bestSellers.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-4 px-4 py-3">
                    <span className="text-[11px] text-muted">{toFa(i + 1)}</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.images[0]?.url || '/images/products/bag-01.jpg'}
                      alt={p.name}
                      className="h-11 w-11 shrink-0 border border-line object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-medium text-ink">{p.name}</p>
                      <p className="text-[11px] text-muted">
                        {toFa(p.soldCount)} فروش — {formatPrice(p.price)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      <p className="mt-10 text-[11px] text-muted">
        وضعیت پرداخت‌های امروز در جدول سفارش‌ها با برچسب{' '}
        <span className="text-ink">{PAYMENT_STATUS.PAID}</span> مشخص می‌شود.
      </p>
    </div>
  );
}