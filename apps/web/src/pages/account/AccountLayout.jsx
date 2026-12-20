import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { User, Package, MapPin, Heart, MessageSquare, History, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './account.css';

const NAV = [
  { to: '/account', label: 'پروفایل', icon: User, end: true },
  { to: '/account/orders', label: 'سفارش‌های من', icon: Package, end: false },
  { to: '/account/addresses', label: 'آدرس‌ها', icon: MapPin, end: false },
  { to: '/account/wishlist', label: 'علاقه‌مندی‌ها', icon: Heart, end: false },
  { to: '/account/reviews', label: 'نظرات من', icon: MessageSquare, end: false },
  { to: '/account/recently-viewed', label: 'بازدیدهای اخیر', icon: History, end: false },
];

export default function AccountLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const handleLogout = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await logout();
      navigate('/', { replace: true });
    } finally {
      setBusy(false);
    }
  };

  const fullName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'کاربر اتو درایو';

  return (
    <div className="container">
      <div className="dash">
        <aside className="dash-side">
          <div className="dash-user">
            <strong>{fullName || 'کاربر اتو درایو'}</strong>
            <span>{user?.email || ''}</span>
          </div>
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `dash-link${isActive ? ' is-active' : ''}`}
              >
                <Icon size={15} />
                {item.label}
              </NavLink>
            );
          })}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) => `dash-link acc-admin-link${isActive ? ' is-active' : ''}`}>
              <Shield size={15} />
              پنل مدیریت
            </NavLink>
          )}
          <button type="button" className="dash-link acc-logout" onClick={handleLogout} disabled={busy}>
            <LogOut size={15} />
            {busy ? 'در حال خروج…' : 'خروج از حساب'}
          </button>
        </aside>
        <div className="acc-main">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
