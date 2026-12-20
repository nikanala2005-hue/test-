import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  ShoppingCart,
  Menu,
  X,
  ChevronDown,
  Truck,
  Ticket,
  ShieldCheck,
  LogOut,
  LayoutDashboard,
  Heart,
  Package,
  ArrowLeft,
  Loader2,
  ImageOff,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { api } from '../lib/api';
import { getCategories } from '../lib/catalog';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { formatNumber, toFa } from '../lib/format';

const NAV = [
  { to: '/', label: 'خانه' },
  { to: '/shop', label: 'دسته‌بندی محصولات', mega: true },
  { to: '/brands', label: 'برندها' },
  { to: '/shop?sort=popular', label: 'بهترین فروش‌ها' },
  { to: '/about', label: 'درباره ما' },
  { to: '/contact', label: 'تماس با ما' },
];

const ANNOUNCE_ICONS = [Truck, Ticket, ShieldCheck];

export default function Header() {
  const [categories, setCategories] = useState([]);
  const [megaOpen, setMegaOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [stuck, setStuck] = useState(false);
  const inputRef = useRef(null);
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setDrawerOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 60);
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setDrawerOpen(false);
        setMegaOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (term.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const data = await api.get(`/products/suggest?q=${encodeURIComponent(term.trim())}`);
        setResults(data.items);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [term]);

  const announcements = settings.announcement?.length
    ? settings.announcement
    : [
        'ارسال رایگان برای سفارش‌های بالای ۵ میلیون تومان',
        'تخفیف ویژه اولین خرید با کد WELCOME10',
        'ضمانت بازگشت کالا تا ۳۰ روز',
      ];

  const submitSearch = (e) => {
    e.preventDefault();
    if (!term.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(term.trim())}`);
    setSearchOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <>
      <div className="announce">
        <div className="container">
          <div className="announce-inner">
            {announcements.slice(0, 3).map((text, index) => {
              const Icon = ANNOUNCE_ICONS[index] || ShieldCheck;
              return (
                <div className="announce-item" key={text}>
                  <Icon size={14} />
                  <span>{text}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <header className={`site-header ${stuck ? 'is-stuck' : ''}`} onMouseLeave={() => setMegaOpen(false)}>
        <div className="container">
          <div className="header-inner">
            <Link to="/" className="brand" aria-label="اتو درایو">
              <BrandLogo size={44} />
              <div>
                <div className="brand-name">اتو درایو</div>
                <div className="brand-tag">عملکرد بهتر، رانندگی بهتر</div>
              </div>
            </Link>

            <nav className="main-nav" aria-label="منوی اصلی">
              {NAV.map((item) => (
                <div
                  className="nav-item"
                  key={item.label}
                  onMouseEnter={() => setMegaOpen(!!item.mega)}
                >
                  <Link
                    to={item.to}
                    className={`nav-link ${
                      item.to.includes('?')
                        ? `${location.pathname}${location.search}` === item.to
                          ? 'is-active'
                          : ''
                        : location.pathname === item.to
                          ? 'is-active'
                          : ''
                    }`}
                  >
                    {item.label}
                    {item.mega && <ChevronDown size={13} />}
                  </Link>
                </div>
              ))}
            </nav>

            <div className="header-actions">
              <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="جستجو">
                <Search size={20} />
              </button>
              <Link to={user ? '/account' : '/login'} className="icon-btn" aria-label="حساب کاربری">
                <User size={20} />
              </Link>
              <Link to="/cart" className="icon-btn" aria-label="سبد خرید">
                <ShoppingCart size={20} />
                {count > 0 && <span className="cart-badge">{toFa(count)}</span>}
              </Link>
              <button type="button" className="icon-btn mobile-only" onClick={() => setDrawerOpen(true)} aria-label="منو">
                <Menu size={21} />
              </button>
            </div>
          </div>
        </div>

        {megaOpen && (
          <div className="mega" onMouseEnter={() => setMegaOpen(true)}>
            <div className="container">
              <div className="mega-grid">
                {categories.map((cat) => (
                  <Link className="mega-cat" to={`/shop?category=${cat.slug}`} key={cat.id}>
                    {cat.image ? <img src={cat.image} alt={cat.name} loading="lazy" /> : <ImageOff size={16} />}
                    <span>
                      {cat.name}
                      <small>{toFa(cat.productCount)} محصول</small>
                    </span>
                  </Link>
                ))}
              </div>
              <div className="mega-foot">
                <span>قطعات اصلی با ضمانت اصالت کالا و ارسال سریع به سراسر کشور</span>
                <Link to="/shop" className="link-more">
                  مشاهده همه محصولات <ArrowLeft size={13} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {drawerOpen && (
        <>
          <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)} />
          <aside className="drawer" aria-label="منوی موبایل">
            <div className="drawer-head">
              <div className="brand">
                <BrandLogo size={32} />
                <div className="brand-name" style={{ fontSize: 17 }}>
                  اتو درایو
                </div>
              </div>
              <button type="button" className="icon-btn" onClick={() => setDrawerOpen(false)} aria-label="بستن">
                <X size={20} />
              </button>
            </div>
            <div className="drawer-body">
              <button
                type="button"
                className="drawer-link"
                style={{ width: '100%' }}
                onClick={() => {
                  setDrawerOpen(false);
                  setSearchOpen(true);
                }}
              >
                جستجوی محصولات <Search size={16} />
              </button>
              {NAV.map((item) => (
                <Link key={item.label} to={item.to} className="drawer-link">
                  {item.label}
                  <ArrowLeft size={15} />
                </Link>
              ))}
              <div className="hr" />
              <div style={{ fontSize: 11.5, color: '#999', padding: '0 12px 6px' }}>دسته‌بندی‌ها</div>
              {categories.slice(0, 8).map((cat) => (
                <Link key={cat.id} to={`/shop?category=${cat.slug}`} className="drawer-link">
                  {cat.name}
                  <ArrowLeft size={14} />
                </Link>
              ))}
            </div>
            <div className="drawer-foot">
              {user ? (
                <>
                  <Link to="/account" className="btn btn--ghost btn--block">
                    <Package size={16} /> پنل کاربری
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="btn btn--dark btn--block">
                      <LayoutDashboard size={16} /> پنل مدیریت
                    </Link>
                  )}
                  <button type="button" className="btn btn--ghost btn--block" onClick={handleLogout}>
                    <LogOut size={16} /> خروج از حساب
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn--primary btn--block">
                    ورود به حساب
                  </Link>
                  <Link to="/register" className="btn btn--ghost btn--block">
                    ثبت‌نام
                  </Link>
                </>
              )}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 16, fontSize: 11.5, color: '#888' }}>
                <Link to="/account/wishlist">
                  <Heart size={14} /> علاقه‌مندی‌ها
                </Link>
                <Link to="/cart">
                  <ShoppingCart size={14} /> سبد خرید
                </Link>
              </div>
            </div>
          </aside>
        </>
      )}

      {searchOpen && (
        <div className="search-overlay" onClick={() => setSearchOpen(false)}>
          <div className="search-panel" onClick={(e) => e.stopPropagation()}>
            <form className="search-field" onSubmit={submitSearch}>
              <Search size={20} color="#999" />
              <input
                ref={inputRef}
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="نام محصول، کد محصول یا برند را جستجو کنید…"
                aria-label="جستجوی محصول"
              />
              {searching && <Loader2 size={17} className="spin" />}
              <button type="button" className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="بستن">
                <X size={18} />
              </button>
            </form>
            {term.trim().length >= 2 && (
              <div className="search-results">
                {results.map((item) => (
                  <Link key={item.id} to={`/product/${item.slug}`} className="search-result">
                    {item.image && <img src={item.image} alt={item.name} />}
                    <div>
                      <div className="sr-name">{item.name}</div>
                      <div className="sr-meta">
                        {item.brand} · کد {item.sku}
                      </div>
                    </div>
                    <div className="sr-price">{formatNumber(item.price)} تومان</div>
                  </Link>
                ))}
                {!searching && results.length === 0 && (
                  <div className="search-empty">
                    محصولی با این عبارت پیدا نشد. عبارت دیگری امتحان کنید یا{' '}
                    <Link to="/shop" style={{ color: '#D71920', fontWeight: 700 }}>
                      همه محصولات
                    </Link>{' '}
                    را ببینید.
                  </div>
                )}
              </div>
            )}
            {term.trim().length < 2 && (
              <div style={{ padding: '14px 4px 4px', fontSize: 11.5, color: '#999' }}>
                برای دیدن پیشنهادهای لحظه‌ای حداقل ۲ حرف وارد کنید.
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
