import Link from 'next/link';
import { Heart, LogOut, MapPin, Package, User } from 'lucide-react';
import { AccountLogout } from './AccountLogout';

const LINKS = [
  { href: '/account', label: 'اطلاعات حساب', icon: User },
  { href: '/account/orders', label: 'سفارش‌های من', icon: Package },
  { href: '/account/addresses', label: 'آدرس‌ها', icon: MapPin },
  { href: '/wishlist', label: 'علاقه‌مندی‌ها', icon: Heart },
];

export function AccountShell({
  title,
  active,
  children,
  userName,
}: {
  title: string;
  active: string;
  children: React.ReactNode;
  userName: string;
}) {
  return (
    <div className="container-luxe py-10">
      <div className="border-b border-line pb-5">
        <p className="eyebrow">MY ACCOUNT</p>
        <h1 className="mt-2 text-[24px] font-semibold text-ink">{title}</h1>
        <p className="mt-1.5 text-[12px] text-muted">خوش آمدید، {userName}</p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside>
          <nav className="border border-line">
            <ul className="divide-y divide-line">
              {LINKS.map((link) => {
                const isActive = active === link.href;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`flex items-center gap-2.5 px-4 py-3 text-[12.5px] transition-colors ${
                        isActive ? 'bg-cream-100 font-medium text-ink' : 'text-muted hover:bg-cream-50 hover:text-ink'
                      }`}
                    >
                      <link.icon size={15} />
                      {link.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <AccountLogout>
                  <LogOut size={15} />
                  خروج از حساب
                </AccountLogout>
              </li>
            </ul>
          </nav>
        </aside>
        <div>{children}</div>
      </div>
    </div>
  );
}
