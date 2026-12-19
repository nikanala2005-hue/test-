'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

const LINKS = [
  { label: 'داشبورد', href: '/admin' },
  { label: 'محصولات', href: '/admin/products' },
  { label: 'دسته‌بندی‌ها', href: '/admin/categories' },
  { label: 'سفارش‌ها', href: '/admin/orders' },
  { label: 'مشتریان', href: '/admin/customers' },
  { label: 'محتوا', href: '/admin/content' },
  { label: 'خبرنامه', href: '/admin/subscribers' },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="ناوبری پنل مدیریت"
      className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-ink-700 bg-ink-900 px-3 py-2 lg:flex-1 lg:flex-col lg:items-stretch lg:gap-0.5 lg:overflow-x-visible lg:border-b-0 lg:px-4 lg:py-6"
    >
      {LINKS.map((link) => {
        const active =
          link.href === '/admin' ? pathname === '/admin' : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'whitespace-nowrap px-4 py-2.5 text-[13px] transition-colors duration-300 ease-luxe lg:block lg:py-2.5 lg:text-right',
              active
                ? 'bg-ink-800 font-medium text-cream-100'
                : 'text-cream-400 hover:bg-ink-800/60 hover:text-cream-100'
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function LogoutButton() {
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    if (loading) return;
    setLoading(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // حتی در خطا هم به فروشگاه برمی‌گردیم
    }
    window.location.href = '/';
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="btn-ghost !py-2 text-[12px] disabled:opacity-50"
    >
      <LogOut size={14} />
      {loading ? 'در حال خروج…' : 'خروج'}
    </button>
  );
}