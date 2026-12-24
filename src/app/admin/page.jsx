import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { money, toFa } from '@/lib/format';
import AdminProducts from '@/components/AdminProducts';
import AdminOrders from '@/components/AdminOrders';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'پنل مدیریت | حالاچین' };

export default async function AdminPage() {
  const user = await currentUser();
  if (!user) redirect('/login');

  if (user.role !== 'admin') {
    return (
      <div className="shell py-16">
        <div className="card mx-auto max-w-md p-8 text-center">
          <h1 className="text-lg font-black text-ink">دسترسی محدود</h1>
          <p className="mt-2 text-xs leading-6 text-muted">
            این بخش مخصوص مدیر فروشگاه است. با حساب مدیر وارد شوید.
          </p>
          <Link href="/login" className="btn-primary mt-4 text-xs">
            ورود با حساب مدیر
          </Link>
        </div>
      </div>
    );
  }

  const [statsResult, productsResult, ordersResult, categoriesResult] = await Promise.all([
    query(`SELECT
      (SELECT COUNT(*)::int FROM products WHERE is_active = true) AS products,
      (SELECT COUNT(*)::int FROM orders) AS orders,
      (SELECT COALESCE(SUM(total), 0)::int FROM orders WHERE status <> 'cancelled') AS revenue,
      (SELECT COUNT(*)::int FROM users) AS users,
      (SELECT COUNT(*)::int FROM messages) AS messages`),
    query('SELECT id, name, price, compare_price, stock, is_active, badge, image, category_slug FROM products ORDER BY id DESC'),
    query(
      `SELECT o.id, o.customer_name, o.phone, o.total, o.status, o.created_at
       FROM orders o ORDER BY o.created_at DESC LIMIT 12`,
    ),
    query('SELECT slug, name FROM categories ORDER BY sort ASC'),
  ]);

  const stats = statsResult.rows[0];

  return (
    <div className="shell py-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-black text-ink">پنل مدیریت فروشگاه</h1>
          <p className="mt-1 text-xs text-muted">خوش آمدید {user.name} — مدیریت محصولات و سفارش‌ها</p>
        </div>
        <Link href="/" className="btn-ghost text-xs">
          مشاهده فروشگاه
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'محصولات فعال', value: toFa(stats.products) },
          { label: 'سفارش‌ها', value: toFa(stats.orders) },
          { label: 'درآمد ثبت‌شده', value: `${money(stats.revenue)} تومان` },
          { label: 'کاربران', value: toFa(stats.users) },
        ].map((card) => (
          <div key={card.label} className="card p-4">
            <p className="text-[11px] font-bold text-muted">{card.label}</p>
            <p className="mt-1.5 text-base font-black text-ink">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-5">
        <AdminProducts products={productsResult.rows} categories={categoriesResult.rows} />
        <AdminOrders orders={ordersResult.rows} />
        <p className="text-[11px] text-muted">
          پیام‌های دریافت‌شده از فرم تماس: <span className="font-bold text-ink">{toFa(stats.messages)}</span>
        </p>
      </div>
    </div>
  );
}
