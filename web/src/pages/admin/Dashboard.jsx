import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowUpRight, Package, ShoppingCart, TrendingUp, Users } from 'lucide-react';
import { api } from '../../lib/api.js';
import { formatDate, formatNumber, formatPrice, toPersianDigits } from '../../lib/format.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useDocumentTitle } from '../../hooks/useReveal.js';

function SalesChart({ series }) {
  if (!series?.length) return null;
  const max = Math.max(...series.map((point) => point.total), 1);
  const width = 640;
  const height = 160;
  const step = width / Math.max(series.length - 1, 1);

  const points = series.map((point, index) => {
    const x = index * step;
    const y = height - (point.total / max) * (height - 20) - 6;
    return `${x},${y}`;
  });

  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[13px] font-bold text-ink">فروش ۱۴ روز گذشته</h2>
        <span className="text-[11px] text-muted">حداکثر روزانه: {formatPrice(max)}</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full" role="img" aria-label="نمودار فروش">
        <defs>
          <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A5C900" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#A5C900" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polyline
          points={`0,${height} ${points.join(' ')} ${width},${height}`}
          fill="url(#salesFill)"
          stroke="none"
        />
        <polyline points={points.join(' ')} fill="none" stroke="#A5C900" strokeWidth="2.5" strokeLinejoin="round" />
        {series.map((point, index) => (
          <circle
            key={point.day}
            cx={index * step}
            cy={height - (point.total / max) * (height - 20) - 6}
            r="2.5"
            fill="#090909"
          />
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-[9.5px] text-muted">
        <span>{formatDate(series[0].day)}</span>
        <span>{formatDate(series[series.length - 1].day)}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  useDocumentTitle('پیشخوان مدیریت');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/stats')
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>
    );
  }

  if (error) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-[12.5px] text-red-600">{error}</div>;
  }

  const cards = [
    { label: 'درآمد کل', value: formatPrice(stats.revenue), Icon: TrendingUp },
    { label: 'سفارش‌ها', value: `${formatNumber(stats.orders)} سفارش`, Icon: ShoppingCart },
    { label: 'مشتریان', value: `${formatNumber(stats.customers)} نفر`, Icon: Users },
    { label: 'محصولات فعال', value: `${formatNumber(stats.products)} محصول`, Icon: Package },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-[17px] font-extrabold text-ink">پیشخوان</h1>
        <div className="flex gap-2 text-[11px]">
          <span className="rounded-full bg-white px-3 py-1.5 text-muted ring-1 ring-line">
            در انتظار تأیید: <b className="text-ink">{toPersianDigits(stats.pending)}</b>
          </span>
          <span className="rounded-full bg-white px-3 py-1.5 text-muted ring-1 ring-line">
            کم‌موجود: <b className="text-ink">{toPersianDigits(stats.lowStock.length)}</b>
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, Icon }) => (
          <div key={label} className="rounded-xl border border-line bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] text-muted">{label}</span>
              <Icon className="h-4 w-4 text-lime-dark" strokeWidth={1.7} />
            </div>
            <p className="mt-2 text-[15px] font-extrabold text-ink">{value}</p>
          </div>
        ))}
      </div>

      <SalesChart series={stats.salesSeries} />

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-[13px] font-bold text-ink">آخرین سفارش‌ها</h2>
            <Link to="/admin/orders" className="text-[11px] text-muted hover:text-ink">
              همه سفارش‌ها
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {stats.recentOrders.length ? (
              stats.recentOrders.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                  <div>
                    <p className="text-[12px] font-semibold text-ink">{order.number}</p>
                    <p className="text-[10.5px] text-muted">
                      {order.fullName} · {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="text-[12px] font-bold text-ink">{formatPrice(order.total)}</p>
                    <p className="text-[10.5px] text-muted">{order.statusLabel}</p>
                  </div>
                </li>
              ))
            ) : (
              <li className="px-4 py-6 text-center text-[12px] text-muted">سفارشی ثبت نشده است.</li>
            )}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-line bg-white">
            <h2 className="border-b border-line px-4 py-3 text-[13px] font-bold text-ink">پرفروش‌ترین‌ها</h2>
            <ul className="divide-y divide-line">
              {stats.topProducts.length ? (
                stats.topProducts.map((product) => (
                  <li key={product.name} className="flex items-center justify-between px-4 py-2">
                    <span className="line-clamp-1 text-[11.5px] text-ink">{product.name}</span>
                    <span className="text-[11px] text-muted">{toPersianDigits(product.qty)} عدد</span>
                  </li>
                ))
              ) : (
                <li className="px-4 py-5 text-center text-[12px] text-muted">داده‌ای موجود نیست.</li>
              )}
            </ul>
          </div>

          <div className="rounded-xl border border-line bg-white">
            <h2 className="flex items-center gap-1.5 border-b border-line px-4 py-3 text-[13px] font-bold text-ink">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
              هشدار موجودی
            </h2>
            <ul className="divide-y divide-line">
              {stats.lowStock.length ? (
                stats.lowStock.map((item) => (
                  <li key={item.id} className="flex items-center justify-between px-4 py-2">
                    <span className="line-clamp-1 text-[11.5px] text-ink">{item.name}</span>
                    <span className="text-[11px] font-semibold text-amber-600">
                      {toPersianDigits(item.stock)} عدد
                    </span>
                  </li>
                ))
              ) : (
                <li className="px-4 py-5 text-center text-[12px] text-muted">موجودی همه محصولات مناسب است.</li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link to="/admin/products/new" className="btn-primary">
          افزودن محصول
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
        <Link to="/admin/content" className="btn-outline">
          ویرایش محتوای صفحه اصلی
        </Link>
      </div>
    </div>
  );
}
