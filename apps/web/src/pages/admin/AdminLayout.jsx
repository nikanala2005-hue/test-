import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Layers,
  Tags,
  Image as ImageIcon,
  Ticket,
  Star,
  Mail,
  MessageSquare,
  Settings as SettingsIcon,
  Store,
  LogOut,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './admin.css';

const NAV = [
  { to: '/admin', label: 'داشبورد', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'محصولات', icon: Package },
  { to: '/admin/orders', label: 'سفارش‌ها', icon: ShoppingCart },
  { to: '/admin/customers', label: 'مشتریان', icon: Users },
  { to: '/admin/categories', label: 'دسته‌بندی‌ها', icon: Layers },
  { to: '/admin/brands', label: 'برندها', icon: Tags },
  { to: '/admin/banners', label: 'بنرها', icon: ImageIcon },
  { to: '/admin/coupons', label: 'کدهای تخفیف', icon: Ticket },
  { to: '/admin/reviews', label: 'نظرات', icon: Star },
  { to: '/admin/newsletter', label: 'خبرنامه', icon: Mail },
  { to: '/admin/messages', label: 'پیام‌ها', icon: MessageSquare },
  { to: '/admin/settings', label: 'تنظیمات', icon: SettingsIcon },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const adminName = user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : '';
  const initial = adminName ? adminName.charAt(0) : 'A';

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/');
    }
  };

  return (
    <div className="adm-shell">
      <aside className="adm-side">
        <div className="adm-brand">
          <span className="adm-brand-mark">AD</span>
          <div>
            <span className="adm-brand-name">اتو درایو</span>
            <span className="adm-brand-tag">پنل مدیریت فروشگاه</span>
          </div>
        </div>

        <nav className="adm-nav">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="adm-side-foot">
          <Link to="/" className="adm-side-link">
            <Store size={16} />
            مشاهده فروشگاه
          </Link>
          <button type="button" className="adm-side-link" onClick={handleLogout} style={{ width: '100%' }}>
            <LogOut size={16} />
            خروج از حساب
          </button>
        </div>
      </aside>

      <div style={{ minWidth: 0 }}>
        <header className="adm-top">
          <div className="adm-top-user">
            <span className="adm-avatar">{initial}</span>
            <div>
              <strong>{adminName || 'مدیر فروشگاه'}</strong>
              <span>
                <UserRound size={11} style={{ verticalAlign: '-2px' }} /> مدیر سیستم
              </span>
            </div>
          </div>
          <div className="adm-top-actions">
            <Link to="/" className="btn btn--ghost btn--sm">
              <Store size={14} />
              مشاهده فروشگاه
            </Link>
            <button type="button" className="btn btn--dark btn--sm" onClick={handleLogout}>
              <LogOut size={14} />
              خروج
            </button>
          </div>
        </header>

        <main className="adm-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
