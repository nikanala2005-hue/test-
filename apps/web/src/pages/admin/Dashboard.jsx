import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Wallet,
  TrendingUp,
  CalendarDays,
  Users,
  Package,
  PackageX,
  Star,
  Mail,
  MessageSquare,
  RefreshCw,
  ImageOff,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../../lib/api';
import { toFa, formatNumber, formatPrice, formatDateTime, ORDER_STATUS, PAYMENT_STATUS } from '../../lib/format';

function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="stat-card">
      <span className="stat-label">
        <Icon size={14} /> {label}
      </span>
      <div className="stat-value">{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  );
}

function SkStats() {
  return (
    <div className="stat-grid">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="stat-card">
          <div className="skeleton" style={{ height: 12, width: '55%' }} />
          <div className="skeleton" style={{ height: 22, width: '75%', margin: '12px 0 8px' }} />
          <div className="skeleton" style={{ height: 10, width: '45%' }} />
        </div>
      ))}
    </div>
  );
}

function SalesChart({ chart }) {
  const max = Math.max(...chart.map((d) => d.revenue), 1);
  return (
    <div>
      <div className="adm-chart">
        {chart.map((d) => {
          const h = d.revenue > 0 ? Math.max((d.revenue / max) * 100, 4) : 0;
          return (
            <div key={d.day} className={`adm-chart-col${d.revenue === 0 ? ' is-zero' : ''}`}>
              <div
                className="adm-chart-bar"
                style={{ height: `${h}%` }}
                title={`${formatPrice(d.revenue)} — ${formatNumber(d.orders)} سفارش`}
              />
              <span className="adm-chart-day">{toFa(d.day.slice(8))}</span>
            </div>
          );
        })}
      </div>
      <div className="adm-chart-legend">
        <span>
          <i className="adm-dot-red" /> روز با فروش
        </span>
        <span>
          <i className="adm-dot-gray" /> بدون فروش
        </span>
        <span>برای مشاهده مبلغ هر روز، نشانگر را روی ستون نگه دارید.</span>
      </div>
    </div>
  );
}

function RecentOrders({ orders }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>شماره سفارش</th>
            <th>مشتری</th>
            <th>مبلغ</th>
            <th>وضعیت</th>
            <th>پرداخت</th>
            <th>تاریخ</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            const st = ORDER_STATUS[o.status] || { label: o.status, tone: 'muted' };
            const pay = PAYMENT_STATUS[o.payment_status] || { label: o.payment_status, tone: 'muted' };
            return (
              <tr key={o.id}>
                <td className="adm-num">#{toFa(o.order_number)}</td>
                <td>{`${o.first_name || ''} ${o.last_name || ''}`.trim()}</td>
                <td className="adm-num">{formatPrice(o.total)}</td>
                <td>
                  <span className={`badge badge--${st.tone}`}>{st.label}</span>
                </td>
                <td>
                  <span className={`badge badge--${pay.tone}`}>{pay.label}</span>
                </td>
                <td>{formatDateTime(o.created_at)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function TopProducts({ products }) {
  return (
    <div className="adm-toplist">
      {products.map((p) => (
        <div key={p.id} className="adm-toplist-row">
          {p.image ? (
            <img src={p.image} alt={p.name} className="adm-thumb" />
          ) : (
            <span className="adm-thumb">
              <ImageOff size={16} />
            </span>
          )}
          <div style={{ minWidth: 0 }}>
            <div className="n">{p.name}</div>
            <div className="s">{p.stock > 0 ? `${formatNumber(p.stock)} عدد موجود` : 'ناموجود'}</div>
          </div>
          <div className="num">{formatNumber(p.sold_count)} فروش</div>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/admin/stats');
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>
            <LayoutDashboard size={20} /> داشبورد مدیریت
          </h1>
          <p>نمای کلی عملکرد فروشگاه اتو درایو</p>
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'spin' : ''} /> به‌روزرسانی
        </button>
      </div>

      {error && (
        <div className="alert alert--error adm-sk-block">
          <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
          <button type="button" className="btn btn--sm btn--ghost" style={{ marginInlineStart: 8 }} onClick={load}>
            تلاش مجدد
          </button>
        </div>
      )}

      {loading && !stats && (
        <>
          <SkStats />
          <div className="panel" style={{ marginTop: 16 }}>
            <div className="skeleton" style={{ height: 200 }} />
          </div>
        </>
      )}

      {stats && (
        <>
          <div className="stat-grid">
            <StatCard icon={ShoppingCart} label="کل سفارش‌ها" value={formatNumber(stats.orders_total)} hint={`${formatNumber(stats.orders_pending)} در انتظار پردازش`} />
            <StatCard icon={Wallet} label="درآمد کل" value={formatPrice(stats.revenue_total)} hint="مجموع سفارش‌های پرداخت‌شده" />
            <StatCard icon={TrendingUp} label="درآمد امروز" value={formatPrice(stats.revenue_today)} hint="از ابتدای امروز" />
            <StatCard icon={CalendarDays} label="درآمد این ماه" value={formatPrice(stats.revenue_month)} hint="از ابتدای ماه جاری" />
            <StatCard icon={Users} label="مشتریان" value={formatNumber(stats.customers)} hint="کاربران ثبت‌نام‌شده" />
            <StatCard icon={Package} label="محصولات فعال" value={formatNumber(stats.products_total)} hint="در حال نمایش در فروشگاه" />
            <StatCard icon={PackageX} label="محصولات ناموجود" value={formatNumber(stats.products_out)} hint="موجودی صفر" />
            <StatCard icon={Star} label="نظرات در انتظار" value={formatNumber(stats.reviews_pending)} hint="نیازمند بررسی" />
            <StatCard icon={Mail} label="مشترکان خبرنامه" value={formatNumber(stats.subscribers)} hint="ایمیل‌های ثبت‌شده" />
            <StatCard icon={MessageSquare} label="پیام‌های خوانده‌نشده" value={formatNumber(stats.unread_messages)} hint="صندوق پیام‌ها" />
          </div>

          <div className="panel" style={{ marginTop: 16 }}>
            <div className="panel-head">
              <div>
                <div className="panel-title">فروش ۱۴ روز اخیر</div>
                <div className="panel-sub">درآمد روزانه بر اساس سفارش‌های پرداخت‌شده</div>
              </div>
            </div>
            {Array.isArray(stats.chart) && stats.chart.length > 0 ? (
              <SalesChart chart={stats.chart} />
            ) : (
              <div className="empty">
                <TrendingUp size={30} />
                <h3>داده‌ای برای نمایش نیست</h3>
                پس از ثبت اولین سفارش‌ها، نمودار فروش در این بخش نمایش داده می‌شود.
              </div>
            )}
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <div className="panel-title">آخرین سفارش‌ها</div>
                <div className="panel-sub">۶ سفارش اخیر ثبت‌شده در فروشگاه</div>
              </div>
              <Link to="/admin/orders" className="btn btn--ghost btn--sm">
                مشاهده همه
              </Link>
            </div>
            {stats.recentOrders?.length ? (
              <RecentOrders orders={stats.recentOrders} />
            ) : (
              <div className="empty">
                <ShoppingCart size={30} />
                <h3>سفارشی ثبت نشده است</h3>
                هنوز هیچ سفارشی در فروشگاه ثبت نشده است.
              </div>
            )}
          </div>

          <div className="panel">
            <div className="panel-head">
              <div>
                <div className="panel-title">پرفروش‌ترین محصولات</div>
                <div className="panel-sub">بر اساس تعداد فروش</div>
              </div>
              <Link to="/admin/products" className="btn btn--ghost btn--sm">
                مدیریت محصولات
              </Link>
            </div>
            {stats.topProducts?.length ? (
              <TopProducts products={stats.topProducts} />
            ) : (
              <div className="empty">
                <Package size={30} />
                <h3>محصولی موجود نیست</h3>
                برای شروع، اولین محصول را اضافه کنید.
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
