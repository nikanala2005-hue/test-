import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, PackageSearch, Search as SearchIcon } from 'lucide-react';
import ProductGrid from '../components/product/ProductGrid.jsx';
import { ProductGridSkeleton } from '../components/ui/Skeleton.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { api } from '../lib/api.js';
import { formatNumber, toEnglishDigits, toPersianDigits } from '../lib/format.js';
import { useDocumentTitle } from '../hooks/useReveal.js';

const LIMIT = 12;

const SORT_OPTIONS = [
  { value: 'newest', label: 'جدیدترین' },
  { value: 'popular', label: 'پرفروش‌ترین' },
  { value: 'price-asc', label: 'ارزان‌ترین' },
  { value: 'price-desc', label: 'گران‌ترین' },
  { value: 'discount', label: 'بیشترین تخفیف' },
  { value: 'rating', label: 'محبوب‌ترین' },
];

function pageWindow(page, pages) {
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  const list = [];
  for (let i = start; i <= end; i += 1) list.push(i);
  return list;
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const query = (params.get('q') || '').trim();
  const page = Number(params.get('page')) || 1;
  const sort = params.get('sort') || 'newest';

  const [term, setTerm] = useState(query);
  const [list, setList] = useState({ items: [], total: 0, pages: 1, loading: true, error: null });
  const [brands, setBrands] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const listTopRef = useRef(null);
  const lastPage = useRef(page);

  useDocumentTitle(query ? `جستجوی «${query}»` : 'جستجو');

  useEffect(() => {
    setTerm(query);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    api('/brands')
      .then((data) => {
        if (!cancelled) setBrands(Array.isArray(data) ? data.slice(0, 6) : []);
      })
      .catch(() => {
        if (!cancelled) setBrands([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const search = new URLSearchParams();
    if (query) search.set('q', query);
    search.set('sort', sort);
    search.set('page', String(page));
    search.set('limit', String(LIMIT));

    let cancelled = false;
    setList((previous) => ({ ...previous, loading: true, error: null }));
    api(`/products?${search.toString()}`)
      .then((data) => {
        if (cancelled) return;
        setList({
          items: Array.isArray(data?.items) ? data.items : [],
          total: Number(data?.total) || 0,
          pages: Math.max(1, Number(data?.pages) || 1),
          loading: false,
          error: null,
        });
      })
      .catch((error) => {
        if (cancelled) return;
        setList((previous) => ({ ...previous, loading: false, error: error.message }));
      });
    return () => {
      cancelled = true;
    };
  }, [query, sort, page, reloadKey]);

  const update = (updates) => {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      let resetPage = false;
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === undefined || value === '') next.delete(key);
        else next.set(key, value);
        if (key !== 'page') resetPage = true;
      });
      if (resetPage) next.delete('page');
      return next;
    });
  };

  const submit = (event) => {
    event.preventDefault();
    const value = toEnglishDigits(term).trim();
    if (value === query) return;
    navigate(`/search?q=${encodeURIComponent(value)}`);
  };

  useEffect(() => {
    if (lastPage.current !== page) {
      lastPage.current = page;
      listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [page]);

  const goToPage = (target) => update({ page: String(target) });
  const numbers = pageWindow(page, list.pages);

  return (
    <div className="container-x py-8 lg:py-10">
      {/* Search form */}
      <form onSubmit={submit} role="search" className="mx-auto mb-8 max-w-xl">
        <label htmlFor="search-input" className="label">
          جستجو در محصولات
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <SearchIcon
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <input
              id="search-input"
              type="search"
              className="field pe-10"
              placeholder="نام محصول، برند یا دسته‌بندی…"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              aria-label="عبارت جستجو"
            />
          </div>
          <button type="submit" className="btn-primary shrink-0">
            جستجو
          </button>
        </div>
      </form>

      {/* Header + sort */}
      <div ref={listTopRef} className="mb-5 scroll-mt-24">
        <h1 className="section-title">
          {query ? (
            <>
              نتایج جستجو برای «{query}»
            </>
          ) : (
            'جستجو'
          )}
        </h1>
        <p className="mt-1.5 text-[12.5px] text-muted">
          {list.loading ? 'در حال بارگذاری…' : `${formatNumber(list.total)} محصول`}
        </p>
      </div>

      <div className="mb-5 flex justify-end">
        <label className="flex items-center gap-2 text-[12px] text-muted">
          مرتب‌سازی:
          <select
            className="field w-auto py-2 text-[12px]"
            value={sort}
            onChange={(event) => update({ sort: event.target.value })}
            aria-label="مرتب‌سازی نتایج"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {list.loading ? (
        <ProductGridSkeleton count={8} />
      ) : list.error ? (
        <EmptyState
          icon={PackageSearch}
          title="خطا در دریافت نتایج"
          description={list.error}
          action={
            <button type="button" className="btn-outline" onClick={() => setReloadKey((key) => key + 1)}>
              تلاش دوباره
            </button>
          }
        />
      ) : list.items.length ? (
        <>
          <ProductGrid products={list.items} columns={4} />
          {list.pages > 1 ? (
            <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="صفحه‌بندی">
              <button
                type="button"
                className="btn-outline px-3 py-2 text-[12px] disabled:opacity-40"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
                aria-label="صفحه قبل"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
              </button>
              {numbers.map((number) => (
                <button
                  key={number}
                  type="button"
                  aria-current={number === page ? 'page' : undefined}
                  className={`h-9 w-9 rounded-[6px] border text-[13px] font-semibold transition-colors duration-150 ${
                    number === page
                      ? 'border-lime bg-lime text-ink'
                      : 'border-line bg-white text-muted hover:border-ink hover:text-ink'
                  }`}
                  onClick={() => goToPage(number)}
                >
                  {toPersianDigits(number)}
                </button>
              ))}
              <button
                type="button"
                className="btn-outline px-3 py-2 text-[12px] disabled:opacity-40"
                disabled={page >= list.pages}
                onClick={() => goToPage(page + 1)}
                aria-label="صفحه بعد"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState
          icon={PackageSearch}
          title={query ? `نتیجه‌ای برای «${query}» پیدا نشد` : 'عبارتی برای جستجو وارد کنید'}
          description="املای عبارت را بررسی کنید یا یکی از پیشنهادهای زیر را امتحان کنید."
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Link to="/products" className="btn-outline text-[12px]">
                همه محصولات
              </Link>
              <Link to="/products?sale=1" className="btn-outline text-[12px]">
                فروش ویژه
              </Link>
              {brands.map((brand) => (
                <Link
                  key={brand.slug}
                  to={`/products?brand=${encodeURIComponent(brand.slug)}`}
                  className="rounded-full border border-line px-3 py-1.5 text-[12px] font-medium text-muted transition-colors hover:border-ink hover:text-ink"
                >
                  {brand.name}
                </Link>
              ))}
            </div>
          }
        />
      )}
    </div>
  );
}
