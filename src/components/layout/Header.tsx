'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Heart, Menu, Search, ShoppingBag, User } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { MobileNav } from './MobileNav';
import { SearchOverlay } from './SearchOverlay';
import { NAV } from '@/lib/constants';
import { toFa } from '@/lib/format';

const MESSAGES = [
  'ارسال رایگان برای سفارش‌های بالای ۵٫۰۰۰٫۰۰۰ تومان',
  'بازگشت کالا تا ۷ روز پس از دریافت',
  'مشاوره خرید چرم: ۰۲۱-۸۸۷۴۵۲۱۰',
];

function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % MESSAGES.length), 5200);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="bg-ink-900 text-cream-200">
      <div className="container-luxe flex h-9 items-center justify-between text-[10.5px] sm:text-[11px]">
        <div className="flex items-center gap-3 text-cream-300/80">
          <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-cream-100">
            اینستاگرام
          </a>
          <span className="h-3 w-px bg-cream-300/30" />
          <a href="https://telegram.org" target="_blank" rel="noreferrer" className="hover:text-cream-100">
            تلگرام
          </a>
        </div>
        <div className="relative flex flex-1 items-center justify-center overflow-hidden">
          <p key={index} className="animate-fade-in truncate px-2 text-center text-cream-100/90">
            {MESSAGES[index]}
          </p>
        </div>
        <div className="hidden items-center gap-3 sm:flex">
          <Link href="/contact" className="text-cream-300/80 hover:text-cream-100">
            پیگیری سفارش
          </Link>
          <span className="h-3 w-px bg-cream-300/30" />
          <Link href="/about" className="text-cream-300/80 hover:text-cream-100">
            درباره ماجوری
          </Link>
        </div>
      </div>
    </div>
  );
}

export function Header({ user }: { user: { name: string; role: string } | null }) {
  const { count, openCart } = useCart();
  const { count: wishCount } = useWishlist();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openMega, setOpenMega] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div className="sticky top-0 z-[120] w-full">
        <AnnouncementBar />
        <header
          className={`border-b border-line bg-white/95 backdrop-blur transition-shadow duration-300 ${
            scrolled ? 'shadow-[0_10px_30px_-24px_rgba(33,24,19,0.55)]' : ''
          }`}
        >
          <div className="container-luxe">
            <div className="flex h-[70px] items-center justify-between lg:h-[86px]">
              <div className="flex flex-1 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  className="flex h-10 w-10 items-center justify-center text-ink lg:hidden"
                  aria-label="باز کردن منو"
                >
                  <Menu size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="hidden h-10 items-center gap-2 px-2 text-[12.5px] text-muted transition-colors hover:text-ink lg:flex"
                  aria-label="جستجو"
                >
                  <Search size={17} />
                  <span>جستجو در ماجوری</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="flex h-10 w-10 items-center justify-center text-ink lg:hidden"
                  aria-label="جستجو"
                >
                  <Search size={18} />
                </button>
              </div>

              <Link href="/" className="flex flex-col items-center leading-none">
                <span className="font-display text-[26px] tracking-luxe text-ink lg:text-[32px]">MAJORI</span>
                <span className="mt-1 text-[8.5px] tracking-[0.4em] text-muted">LEATHER GOODS</span>
              </Link>

              <div className="flex flex-1 items-center justify-end gap-0.5 sm:gap-1">
                <Link
                  href={user ? '/account' : '/account/login'}
                  className="hidden h-10 items-center gap-1.5 px-2 text-[12.5px] text-ink transition-colors hover:text-muted sm:flex"
                >
                  <User size={17} />
                  <span className="hidden lg:inline">{user ? user.name.split(' ')[0] : 'ورود / ثبت‌نام'}</span>
                </Link>
                <Link
                  href="/wishlist"
                  className="relative flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-muted"
                  aria-label={`علاقه‌مندی‌ها (${wishCount})`}
                >
                  <Heart size={18} />
                  {wishCount > 0 ? (
                    <span className="absolute -top-0.5 left-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink-900 px-1 text-[9px] text-cream-100">
                      {toFa(wishCount)}
                    </span>
                  ) : null}
                </Link>
                <button
                  type="button"
                  onClick={openCart}
                  className="relative flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-muted"
                  aria-label={`سبد خرید (${count})`}
                >
                  <ShoppingBag size={18} />
                  {count > 0 ? (
                    <span className="absolute -top-0.5 left-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink-900 px-1 text-[9px] text-cream-100">
                      {toFa(count)}
                    </span>
                  ) : null}
                </button>
              </div>
            </div>

            <nav className="hidden lg:block" aria-label="ناوبری اصلی">
              <ul className="flex items-center justify-center gap-1 border-t border-line/70">
                {NAV.map((item) => (
                  <li
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setOpenMega(item.mega ? item.label : null)}
                    onMouseLeave={() => setOpenMega(null)}
                  >
                    <Link
                      href={item.href}
                      className="flex items-center gap-1 px-3.5 py-3 text-[12.5px] text-ink transition-colors hover:text-muted xl:px-4"
                      aria-haspopup={item.mega ? 'true' : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {NAV.filter((i) => i.mega).map((item) =>
            openMega === item.label && item.mega ? (
              <div
                key={item.label}
                onMouseEnter={() => setOpenMega(item.label)}
                onMouseLeave={() => setOpenMega(null)}
                className="absolute inset-x-0 top-full hidden animate-fade-in border-b border-line bg-white shadow-[0_28px_50px_-40px_rgba(33,24,19,0.6)] lg:block"
              >
                <div className="container-luxe grid grid-cols-12 gap-8 py-8">
                  <div className="col-span-3">
                    <p className="eyebrow mb-4">{item.mega.columns[0]?.title}</p>
                    <ul className="space-y-2.5">
                      {item.mega.columns[0]?.links.map((link) => (
                        <li key={link.label}>
                          <Link href={link.href} className="link-underline text-[13px] text-ink/85">
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="col-span-3">
                    <p className="eyebrow mb-4">{item.mega.columns[1]?.title || 'پیشنهادها'}</p>
                    <ul className="space-y-2.5">
                      {(item.mega.columns[1]?.links || []).map((link) => (
                        <li key={link.label}>
                          <Link href={link.href} className="link-underline text-[13px] text-ink/85">
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    {item.mega.columns[2] ? (
                      <>
                        <p className="eyebrow mb-4 mt-6">{item.mega.columns[2].title}</p>
                        <ul className="space-y-2.5">
                          {item.mega.columns[2].links.map((link) => (
                            <li key={link.label}>
                              <Link href={link.href} className="link-underline text-[13px] text-ink/85">
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : null}
                  </div>
                  <div className="col-span-6 grid grid-cols-2 gap-4">
                    {item.mega.features.map((f) => (
                      <Link key={f.title} href={f.href} className="group relative overflow-hidden">
                        <div className="aspect-[4/3] w-full overflow-hidden bg-cream-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={f.image}
                            alt={f.title}
                            className="h-full w-full object-cover transition-transform duration-700 ease-luxe group-hover:scale-105"
                          />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/60 via-ink-900/10 to-transparent" />
                        <div className="absolute bottom-4 right-4 text-cream-100">
                          <p className="text-[14px] font-medium">{f.title}</p>
                          <p className="mt-1 text-[11px] text-cream-200/80">{f.subtitle}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : null
          )}
        </header>
      </div>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} user={user} />
    </>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
      <Link href="/" className="hover:text-ink">
        خانه
      </Link>
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <ChevronLeft size={12} className="text-cream-300" />
          {item.href ? (
            <Link href={item.href} className="hover:text-ink">
              {item.label}
            </Link>
          ) : (
            <span className="text-ink">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export { ChevronRight };
