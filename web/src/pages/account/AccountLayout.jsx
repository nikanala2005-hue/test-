import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Heart, LayoutDashboard, LogOut, MapPin, Package, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useDocumentTitle } from '../../hooks/useReveal.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';

const NAV_ITEMS = [
  { to: '/account', label: 'پیشخوان', icon: LayoutDashboard, end: true },
  { to: '/account/orders', label: 'سفارش‌های من', icon: Package },
  { to: '/account/addresses', label: 'آدرس‌ها', icon: MapPin },
  { to: '/account/wishlist', label: 'علاقه‌مندی‌ها', icon: Heart },
  { to: '/account/profile', label: 'اطلاعات حساب', icon: User },
];

export default function AccountLayout() {
  useDocumentTitle('حساب کاربری');
  const { user, loading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="container-x py-8 sm:py-10">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="mt-2 h-4 w-64" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[240px_1fr]">
          <Skeleton className="hidden h-72 lg:block" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const navClass = ({ isActive }) =>
    `flex shrink-0 items-center gap-2 rounded-[6px] px-4 py-2.5 text-[13px] font-medium transition-colors ${
      isActive ? 'bg-ink text-white' : 'text-muted hover:bg-cloud hover:text-ink'
    }`;

  const onLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="bg-offwhite">
      <div className="container-x py-8 sm:py-10">
        <header>
          <h1 className="section-title">حساب کاربری من</h1>
          <p className="mt-1 text-[13px] text-muted">سلام {user.name} عزیز، خوش آمدید.</p>
        </header>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[240px_1fr] lg:gap-8">
          <nav aria-label="منوی حساب کاربری" className="flex gap-2 overflow-x-auto pb-1 no-scrollbar lg:flex-col lg:overflow-visible lg:pb-0">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                  {item.label}
                </NavLink>
              );
            })}
            <button
              type="button"
              onClick={onLogout}
              className="flex shrink-0 items-center gap-2 rounded-[6px] px-4 py-2.5 text-[13px] font-medium text-muted transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.8} />
              خروج از حساب
            </button>
          </nav>

          <div className="min-w-0">
            <Outlet />
          </div>
        </div>

        <p className="mt-10 text-center text-[11.5px] text-muted">
          حساب کاربری به شما امکان پیگیری سفارش‌ها، ذخیره آدرس‌ها و مدیریت علاقه‌مندی‌ها را می‌دهد.
        </p>
      </div>
    </div>
  );
}
