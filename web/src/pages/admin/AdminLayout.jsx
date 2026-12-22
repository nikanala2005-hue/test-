import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Package,
  Settings2,
  ShoppingCart,
  Users,
  ArrowUpRight,
} from 'lucide-react';
import Logo from '../../components/layout/Logo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';

const links = [
  { to: '/admin', label: 'پیشخوان', Icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'محصولات', Icon: Package },
  { to: '/admin/orders', label: 'سفارش‌ها', Icon: ShoppingCart },
  { to: '/admin/customers', label: 'مشتریان', Icon: Users },
  { to: '/admin/marketing', label: 'بازاریابی', Icon: Megaphone },
  { to: '/admin/content', label: 'محتوای سایت', Icon: Settings2 },
];

export default function AdminLayout() {
  const { user, loading, isAdmin, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container-x py-10">
        <Skeleton className="h-8 w-48" />
        <div className="mt-6 grid gap-4 md:grid-cols-[240px_1fr]">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  if (!isAdmin) {
    return (
      <div className="container-x flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-offwhite text-muted">
          <BarChart3 className="h-6 w-6" strokeWidth={1.5} />
        </div>
        <h1 className="mt-4 text-[18px] font-extrabold text-ink">دسترسی به پنل مدیریت مجاز نیست</h1>
        <p className="mt-2 max-w-sm text-[12.5px] leading-6 text-muted">
          این بخش فقط برای مدیران فروشگاه در دسترس است. با حساب مدیر وارد شوید.
        </p>
        <div className="mt-5 flex gap-2">
          <Link to="/" className="btn-outline">
            بازگشت به فروشگاه
          </Link>
          <button type="button" onClick={logout} className="btn-primary">
            تغییر حساب
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-offwhite">
      <div className="container-x grid gap-5 py-6 md:grid-cols-[230px_1fr]">
        <aside className="h-fit rounded-xl border border-line bg-white p-3 md:sticky md:top-24">
          <div className="flex items-center justify-between border-b border-line px-2 pb-3">
            <div>
              <p className="text-[11px] text-muted">پنل مدیریت</p>
              <p className="text-[13px] font-bold text-ink">{user.name}</p>
            </div>
            <Logo size="sm" />
          </div>
          <nav className="mt-3 flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
            {links.map(({ to, label, Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2 rounded-[6px] px-3 py-2.5 text-[12.5px] font-medium transition-colors ${
                    isActive ? 'bg-ink text-white' : 'text-ink/70 hover:bg-offwhite hover:text-ink'
                  }`
                }
              >
                <Icon className="h-4 w-4" strokeWidth={1.7} />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 space-y-1 border-t border-line pt-3">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-[6px] px-3 py-2 text-[12px] text-muted hover:bg-offwhite hover:text-ink"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
              مشاهده فروشگاه
            </Link>
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-[12px] text-muted hover:bg-offwhite hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              خروج از حساب
            </button>
          </div>
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
