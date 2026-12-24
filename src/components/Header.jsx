'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart } from '@/lib/cart';
import { money, toFa } from '@/lib/format';
import {
  CartIcon,
  ChevronDownIcon,
  CloseIcon,
  HeadsetIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from './Icons';

const NAV_LINKS = [
  { href: '/', label: 'خانه' },
  { href: '/shop', label: 'فروشگاه' },
  { href: '/blog', label: 'وبلاگ' },
  { href: '/about', label: 'درباره ما' },
  { href: '/contact', label: 'تماس با ما' },
];

export default function Header({ categories = [] }) {
  const { count } = useCart();
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch('/api/auth/me')
      .then((response) => response.json())
      .then((data) => {
        if (alive) setUser(data.user ?? null);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setMenuOpen(false);
    window.location.href = '/';
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur">
      <div className="bg-brand text-white">
        <div className="shell flex h-10 items-center justify-between gap-4 text-[12px]">
          <nav className="hidden items-center gap-5 md:flex">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="text-white/90 transition hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/account" className="hidden items-center gap-1.5 text-white/90 hover:text-white sm:flex">
              <UserIcon className="h-4 w-4" />
              <span>موجودی:</span>
              <span className="font-bold">{money(user?.balance ?? 0)} تومان</span>
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                <Link href="/account" className="rounded-full bg-white/15 px-3 py-1 font-bold hover:bg-white/25">
                  {user.name}
                </Link>
                <button type="button" onClick={logout} className="text-white/80 transition hover:text-white">
                  خروج
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-white px-3.5 py-1 font-extrabold text-brand transition hover:bg-white/90"
              >
                ورود / ثبت نام
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="border-b border-slate-100">
        <div className="shell flex h-[74px] items-center gap-3 sm:gap-5">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-xl font-black text-white shadow-sm">
              ح
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-black text-ink">حالاچین</span>
              <span className="block text-[10px] font-bold text-muted">کیف و کفش اورجینال</span>
            </span>
          </Link>

          <form action="/shop" className="relative hidden flex-1 items-center md:flex">
            <SearchIcon className="pointer-events-none absolute start-4 h-5 w-5 text-slate-400" />
            <input
              name="search"
              type="search"
              placeholder="جستجو در بین محصولات..."
              aria-label="جستجوی محصول"
              className="field h-12 ps-12 pe-28"
            />
            <button type="submit" className="btn-primary absolute end-1.5 h-9 px-5 text-xs">
              جستجو
            </button>
          </form>

          <div className="ms-auto flex items-center gap-2 md:ms-0">
            <Link
              href="/cart"
              className="relative flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-bold text-ink transition hover:border-brand hover:text-brand"
            >
              <CartIcon className="h-5 w-5" />
              <span className="hidden sm:inline">سبد خرید</span>
              {count > 0 ? (
                <span className="absolute -top-2 -start-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                  {toFa(count)}
                </span>
              ) : null}
            </Link>

            <Link
              href={user ? '/account' : '/login'}
              className="hidden h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-bold text-ink transition hover:border-brand hover:text-brand sm:flex"
            >
              <UserIcon className="h-5 w-5" />
              <span className="hidden lg:inline">{user ? 'حساب من' : 'ورود'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label="منو"
              aria-expanded={menuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-ink md:hidden"
            >
              {menuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="hidden border-b border-slate-100 bg-white md:block">
        <div className="shell flex h-12 items-center gap-1 text-sm">
          <div className="relative">
            <button
              type="button"
              onClick={() => setCategoryOpen((value) => !value)}
              aria-expanded={categoryOpen}
              className="flex items-center gap-2 rounded-lg bg-navy px-4 py-2 text-xs font-bold text-white transition hover:bg-navy-light"
            >
              همه دسته‌بندی‌ها
              <ChevronDownIcon className={`h-4 w-4 transition ${categoryOpen ? 'rotate-180' : ''}`} />
            </button>

            {categoryOpen ? (
              <div className="absolute start-0 top-full z-50 mt-2 w-60 rounded-2xl border border-slate-100 bg-white p-2 shadow-lift">
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/shop?category=${category.slug}`}
                    onClick={() => setCategoryOpen(false)}
                    className="block rounded-xl px-3 py-2 text-xs font-bold text-ink transition hover:bg-soft hover:text-brand"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          <nav className="flex items-center gap-1">
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.slug}
                href={`/shop?category=${category.slug}`}
                className="rounded-lg px-3 py-2 text-xs font-bold text-muted transition hover:bg-soft hover:text-brand"
              >
                {category.name}
              </Link>
            ))}
          </nav>

          <span className="ms-auto flex items-center gap-2 text-xs font-bold text-muted">
            <HeadsetIcon className="h-4 w-4 text-brand" />
            پشتیبانی ۰۲۱-۹۱۰۰۲۲۳۳
          </span>
        </div>
      </div>

      {menuOpen ? (
        <div className="border-b border-slate-100 bg-white p-4 md:hidden">
          <form action="/shop" className="relative flex items-center">
            <SearchIcon className="pointer-events-none absolute start-3.5 h-4 w-4 text-slate-400" />
            <input name="search" type="search" placeholder="جستجو..." className="field h-11 ps-10 text-xs" />
          </form>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl bg-soft px-3 py-2.5 text-xs font-bold text-ink"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.slug}
                href={`/shop?category=${category.slug}`}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl border border-slate-100 px-3 py-2.5 text-xs font-bold text-muted"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}
