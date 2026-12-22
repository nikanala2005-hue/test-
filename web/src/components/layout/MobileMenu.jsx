import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LogIn, LogOut, X } from 'lucide-react';
import Logo from './Logo.jsx';
import { navLinks } from '../../lib/nav.js';
import { useAuth } from '../../context/AuthContext.jsx';

const shopLinks = [
  { label: 'همه محصولات', to: '/products' },
  { label: 'کتانی دویدن', to: '/products?category=running' },
  { label: 'کتانی روزمره', to: '/products?category=casual' },
  { label: 'صندل و دمپایی', to: '/products?category=sandals' },
];

export default function MobileMenu({ open, onClose }) {
  const { user, logout } = useAuth();

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <div className={`fixed inset-0 z-[100] lg:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <button
        type="button"
        aria-label="بستن منو"
        onClick={onClose}
        className={`absolute inset-0 bg-ink/50 transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        className={`absolute inset-y-0 right-0 flex w-[86vw] max-w-sm flex-col bg-white transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-4">
          <Logo size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-9 w-9 items-center justify-center rounded-[6px] text-ink hover:bg-cloud"
          >
            <X className="h-5 w-5" strokeWidth={1.6} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <nav aria-label="منوی موبایل" className="space-y-1">
            {navLinks.map((nav) => (
              <Link
                key={nav.label}
                to={nav.to}
                onClick={onClose}
                className={`block rounded-[6px] px-3 py-2.5 text-[13.5px] font-semibold transition-colors hover:bg-offwhite ${
                  nav.sale ? 'text-red-600' : 'text-ink'
                }`}
              >
                {nav.label}
              </Link>
            ))}
          </nav>

          <div className="mt-6 border-t border-line pt-4">
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wide text-muted">خرید سریع</p>
            <nav className="space-y-1">
              {shopLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={onClose}
                  className="block rounded-[6px] px-3 py-2 text-[12.5px] text-muted transition-colors hover:bg-offwhite hover:text-ink"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="mt-6 border-t border-line pt-4">
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wide text-muted">حساب من</p>
            <nav className="space-y-1">
              <Link
                to="/account"
                onClick={onClose}
                className="block rounded-[6px] px-3 py-2 text-[12.5px] text-muted hover:bg-offwhite hover:text-ink"
              >
                پنل کاربری
              </Link>
              <Link
                to="/account/orders"
                onClick={onClose}
                className="block rounded-[6px] px-3 py-2 text-[12.5px] text-muted hover:bg-offwhite hover:text-ink"
              >
                سفارش‌های من
              </Link>
              <Link
                to="/track"
                onClick={onClose}
                className="block rounded-[6px] px-3 py-2 text-[12.5px] text-muted hover:bg-offwhite hover:text-ink"
              >
                پیگیری سفارش
              </Link>
            </nav>
          </div>
        </div>

        <div className="border-t border-line p-4">
          {user ? (
            <button
              type="button"
              onClick={() => {
                logout();
                onClose();
              }}
              className="btn-outline w-full"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.7} />
              خروج از حساب
            </button>
          ) : (
            <Link to="/login" onClick={onClose} className="btn-primary w-full">
              <LogIn className="h-4 w-4" strokeWidth={1.7} />
              ورود / ثبت‌نام
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
