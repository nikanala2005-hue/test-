import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { money, toFa } from '@/lib/format';
import LogoutButton from '@/components/LogoutButton';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'حساب کاربری | حالاچین' };

const STATUS = {
  pending: { label: 'در انتظار پرداخت', className: 'bg-amber-50 text-amber-700' },
  paid: { label: 'پرداخت شده', className: 'bg-emerald-50 text-emerald-700' },
  shipped: { label: 'ارسال شده', className: 'bg-sky-50 text-sky-700' },
  delivered: { label: 'تحویل شده', className: 'bg-emerald-50 text-emerald-700' },
  cancelled: { label: 'لغو شده', className: 'bg-rose-50 text-rose-700' },
};

export default async function AccountPage() {
  const user = await currentUser();
  if (!user) redirect('/login');

  const { rows: orders } = await query(
    `SELECT o.*, COALESCE(
        json_agg(json_build_object('name', i.name, 'qty', i.qty, 'price', i.price, 'image', i.image)) FILTER (WHERE i.id IS NOT NULL),
        '[]'
     ) AS items
     FROM orders o
     LEFT JOIN order_items i ON i.order_id = o.id
     WHERE o.user_id = $1
     GROUP BY o.id
     ORDER BY o.created_at DESC`,
    [user.id],
  );

  const totalSpent = orders
    .filter((order) => order.status !== 'cancelled')
    .reduce((sum, order) => sum + Number(order.total), 0);

  return (
    <div className="shell py-6">
      <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <aside className="card h-fit p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-lg font-black text-white">
              {user.name?.slice(0, 1)}
            </span>
            <div>
              <p className="text-sm font-extrabold text-ink">{user.name}</p>
              <p className="text-[11px] text-muted" dir="ltr">
                {user.email}
              </p>
            </div>
          </div>

          <dl className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-muted">تعداد سفارش‌ها</dt>
              <dd className="font-bold text-ink">{toFa(orders.length)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">مجموع خرید</dt>
              <dd className="font-bold text-ink">{money(totalSpent)} تومان</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-col gap-2">
            {user.role === 'admin' ? (
              <Link href="/admin" className="btn-navy text-xs">
                پنل مدیریت فروشگاه
              </Link>
            ) : null}
            <Link href="/shop" className="btn-ghost text-xs">
              ادامه خرید
            </Link>
            <LogoutButton />
          </div>
        </aside>

        <div>
          <h1 className="mb-4 text-xl font-black text-ink">سفارش‌های من</h1>

          {orders.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-sm font-extrabold text-ink">هنوز سفارشی ثبت نکرده‌اید</p>
              <p className="mt-1.5 text-xs text-muted">اولین خرید خود را از فروشگاه انجام دهید.</p>
              <Link href="/shop" className="btn-primary mt-4 text-xs">
                مشاهده محصولات
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => {
                const status = STATUS[order.status] ?? STATUS.pending;
                return (
                  <div key={order.id} className="card p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-extrabold text-ink">سفارش #{toFa(order.id)}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${status.className}`}>
                          {status.label}
                        </span>
                      </div>
                      <span className="text-[11px] text-muted">
                        {new Date(order.created_at).toLocaleDateString('fa-IR')}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex items-center gap-2 rounded-xl bg-soft p-1.5 pe-3">
                          <img src={item.image} alt={item.name} className="h-9 w-9 rounded-lg object-cover" />
                          <span className="text-[11px] font-bold text-ink">
                            {item.name} × {toFa(item.qty)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                      <span className="text-muted">مبلغ کل</span>
                      <span className="font-extrabold text-brand">{money(order.total)} تومان</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
