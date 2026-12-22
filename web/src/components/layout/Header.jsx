import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User } from 'lucide-react';
import Logo from './Logo.jsx';
import MegaMenu from './MegaMenu.jsx';
import SearchOverlay from './SearchOverlay.jsx';
import MobileMenu from './MobileMenu.jsx';
import { navLinks } from '../../lib/nav.js';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { toPersianDigits } from '../../lib/format.js';

export default function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mega, setMega] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const { count, setOpen: setCartOpen } = useCart();
  const { count: wishCount } = useWishlist();
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setSearchOpen(false);
    setMenuOpen(false);
    setMega(null);
  }, [location.pathname, location.search]);

  return (
    <header
      className={`relative sticky top-0 z-50 bg-white transition-shadow duration-200 ${
        scrolled ? 'shadow-[0_1px_0_rgba(9,9,9,0.08),0_8px_24px_-24px_rgba(9,9,9,0.5)]' : 'border-b border-line'
      }`}
    >
      <div className="container-x grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 lg:h-[74px]">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="باز کردن منو"
            className="flex h-9 w-9 items-center justify-center rounded-[6px] text-ink transition-colors hover:bg-cloud lg:hidden"
          >
            <Menu className="h-5 w-5" strokeWidth={1.6} />
          </button>
          <Logo className="hidden lg:flex" />
        </div>

        <div className="flex items-center justify-center">
          <Logo className="lg:hidden" size="sm" />
          <nav aria-label="ناوبری اصلی" className="hidden h-[74px] items-center gap-7 lg:flex">
            {navLinks.map((nav) => {
              const active = nav.match(location.pathname, location.search);
              return (
                <div
                  key={nav.label}
                  className="relative flex h-full items-center"
                  onMouseEnter={() => setMega(nav.mega || null)}
                  onMouseLeave={() => setMega(null)}
                >
                  <Link
                    to={nav.to}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex h-full items-center text-[12.5px] font-semibold transition-colors ${
                      active ? 'text-ink' : 'text-ink/70 hover:text-ink'
                    } ${nav.sale ? 'text-red-600 hover:text-red-600' : ''}`}
                  >
                    {nav.label}
                    <span
                      className={`absolute -bottom-px right-0 h-[2px] bg-lime transition-all duration-300 ${
                        active ? 'w-full' : 'w-0'
                      }`}
                    />
                  </Link>
                  {mega === nav.mega && nav.mega ? (
                    <MegaMenu menuKey={nav.mega} onNavigate={() => setMega(null)} />
                  ) : null}
                </div>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center justify-end gap-0.5">
          <button
            type="button"
            onClick={() => setSearchOpen((value) => !value)}
            aria-label="جستجو"
            aria-expanded={searchOpen}
            className="flex h-9 w-9 items-center justify-center rounded-[6px] text-ink transition-colors hover:bg-cloud"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>
          <Link
            to={user ? '/account' : '/login'}
            aria-label={user ? 'حساب کاربری' : 'ورود / ثبت‌نام'}
            className="flex h-9 w-9 items-center justify-center rounded-[6px] text-ink transition-colors hover:bg-cloud"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </Link>
          <Link
            to="/account/wishlist"
            aria-label="لیست علاقه‌مندی‌ها"
            className="relative flex h-9 w-9 items-center justify-center rounded-[6px] text-ink transition-colors hover:bg-cloud"
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />
            {wishCount > 0 ? (
              <span className="absolute -top-0.5 left-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[9px] font-bold text-white">
                {toPersianDigits(wishCount)}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="سبد خرید"
            className="relative flex h-9 w-9 items-center justify-center rounded-[6px] text-ink transition-colors hover:bg-cloud"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
            {count > 0 ? (
              <span
                key={count}
                className="absolute -top-0.5 left-0 flex h-4 min-w-4 animate-pop items-center justify-center rounded-full bg-lime px-1 text-[9px] font-bold text-ink"
              >
                {toPersianDigits(count)}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
