import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import ProductGrid from '../components/product/ProductGrid.jsx';
import { ProductGridSkeleton } from '../components/ui/Skeleton.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Modal from '../components/ui/Modal.jsx';
import { api } from '../lib/api.js';
import { formatNumber, toPersianDigits } from '../lib/format.js';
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

const FILTER_KEYS = ['category', 'brand', 'q', 'min', 'max', 'size', 'color', 'material', 'inStock', 'sale'];

/* ---------- small local building blocks ---------- */

function Group({ title, children }) {
  return (
    <section className="border-b border-line pb-5 last:border-b-0">
      <h3 className="mb-3 text-[12.5px] font-bold text-ink">{title}</h3>
      {children}
    </section>
  );
}

function Chip({ active, onClick, children, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={title}
      className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors duration-150 ${
        active
          ? 'border-lime bg-lime text-ink'
          : 'border-line bg-white text-muted hover:border-ink hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}

function Option({ active, onClick, children, count }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-center justify-between rounded-[6px] px-2.5 py-2 text-[12.5px] transition-colors duration-150 ${
        active ? 'bg-lime/15 font-semibold text-ink' : 'text-muted hover:bg-cloud hover:text-ink'
      }`}
    >
      <span className="flex items-center gap-2">
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
            active ? 'border-lime bg-lime text-ink' : 'border-line bg-white'
          }`}
        >
          {active ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : null}
        </span>
        {children}
      </span>
      {typeof count === 'number' ? (
        <span className="text-[11px] text-muted">{formatNumber(count)}</span>
      ) : null}
    </button>
  );
}

function PriceForm({ params, update }) {
  const [min, setMin] = useState(params.get('min') || '');
  const [max, setMax] = useState(params.get('max') || '');

  useEffect(() => {
    setMin(params.get('min') || '');
    setMax(params.get('max') || '');
  }, [params]);

  const apply = (event) => {
    event.preventDefault();
    update({ min: min.trim(), max: max.trim() });
  };

  return (
    <form onSubmit={apply} className="flex items-center gap-2">
      <input
        type="number"
        min="0"
        inputMode="numeric"
        className="field py-2 text-[12px]"
        placeholder="از"
        aria-label="حداقل قیمت"
        value={min}
        onChange={(event) => setMin(event.target.value)}
      />
      <span className="shrink-0 text-muted">—</span>
      <input
        type="number"
        min="0"
        inputMode="numeric"
        className="field py-2 text-[12px]"
        placeholder="تا"
        aria-label="حداکثر قیمت"
        value={max}
        onChange={(event) => setMax(event.target.value)}
      />
      <button type="submit" className="btn-outline shrink-0 px-3 py-2 text-[12px]">
        اعمال
      </button>
    </form>
  );
}

/* ---------- shared filter panel (sidebar + mobile modal) ---------- */

function FilterPanel({ filters, params, update, onClear }) {
  const current = (key) => params.get(key) || '';

  const categories = filters?.categories || [];
  const brands = filters?.brands || [];
  const sizes = filters?.sizes || [];
  const colors = filters?.colors || [];
  const materials = filters?.materials || [];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <span className="flex items-center gap-2 text-[13px] font-bold text-ink">
          <SlidersHorizontal className="h-4 w-4" strokeWidth={1.8} />
          فیلترها
        </span>
        <button type="button" onClick={onClear} className="muted-link inline-flex items-center gap-1">
          <RotateCcw className="h-3 w-3" strokeWidth={1.8} />
          حذف فیلترها
        </button>
      </div>

      {!filters ? (
        <div className="flex flex-col gap-3" aria-hidden="true">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="h-4 w-full animate-pulse rounded bg-cloud" style={{ width: `${80 - index * 12}%` }} />
          ))}
        </div>
      ) : null}

      <Group title="دسته‌بندی">
        <div className="flex flex-col gap-0.5">
          <Option active={!current('category')} onClick={() => update({ category: null })}>
            همه محصولات
          </Option>
          {categories.map((category) => (
            <Option
              key={category.slug}
              active={current('category') === category.slug}
              count={category.count}
              onClick={() => update({ category: current('category') === category.slug ? null : category.slug })}
            >
              {category.title}
            </Option>
          ))}
        </div>
      </Group>

      <Group title="برند">
        <div className="flex flex-col gap-0.5">
          <Option active={!current('brand')} onClick={() => update({ brand: null })}>
            همه برندها
          </Option>
          {brands.map((brand) => (
            <Option
              key={brand.slug}
              active={current('brand') === brand.slug}
              count={brand.count}
              onClick={() => update({ brand: current('brand') === brand.slug ? null : brand.slug })}
            >
              <span className="uppercase">{brand.name}</span>
            </Option>
          ))}
        </div>
      </Group>

      <Group title="محدوده قیمت">
        <PriceForm params={params} update={update} />
      </Group>

      {sizes.length ? (
        <Group title="سایز">
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => (
              <Chip
                key={size}
                active={current('size') === size}
                onClick={() => update({ size: current('size') === size ? null : size })}
              >
                {size}
              </Chip>
            ))}
          </div>
        </Group>
      ) : null}

      {colors.length ? (
        <Group title="رنگ">
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => (
              <Chip
                key={`${color.name}-${color.hex}`}
                active={current('color') === color.name}
                onClick={() => update({ color: current('color') === color.name ? null : color.name })}
              >
                <span className="flex items-center gap-1.5">
                  <span
                    className="h-3 w-3 rounded-full border border-line"
                    style={{ backgroundColor: color.hex }}
                    aria-hidden="true"
                  />
                  {color.name}
                </span>
              </Chip>
            ))}
          </div>
        </Group>
      ) : null}

      {materials.length ? (
        <Group title="جنس">
          <div className="flex flex-wrap gap-2">
            {materials.map((material) => (
              <Chip
                key={material}
                active={current('material') === material}
                onClick={() => update({ material: current('material') === material ? null : material })}
              >
                {material}
              </Chip>
            ))}
          </div>
        </Group>
      ) : null}

      <Group title="سایر">
        <div className="flex flex-col gap-2.5">
          <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-ink">
            <input
              type="checkbox"
              className="h-4 w-4 accent-lime"
              checked={current('inStock') === '1'}
              onChange={(event) => update({ inStock: event.target.checked ? '1' : null })}
            />
            فقط کالاهای موجود
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-ink">
            <input
              type="checkbox"
              className="h-4 w-4 accent-lime"
              checked={current('sale') === '1'}
              onChange={(event) => update({ sale: event.target.checked ? '1' : null })}
            />
            فقط کالاهای تخفیف‌دار
          </label>
        </div>
      </Group>
    </div>
  );
}

/* ---------- pagination ---------- */

function pageWindow(page, pages) {
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  const list = [];
  for (let i = start; i <= end; i += 1) list.push(i);
  return list;
}

function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null;
  const numbers = pageWindow(page, pages);

  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="صفحه‌بندی">
      <button
        type="button"
        className="btn-outline px-3 py-2 text-[12px] disabled:opacity-40"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        aria-label="صفحه قبل"
      >
        <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
      </button>
      {numbers[0] > 1 ? <span className="px-1 text-muted">…</span> : null}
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
          onClick={() => onPage(number)}
        >
          {toPersianDigits(number)}
        </button>
      ))}
      {numbers[numbers.length - 1] < pages ? <span className="px-1 text-muted">…</span> : null}
      <button
        type="button"
        className="btn-outline px-3 py-2 text-[12px] disabled:opacity-40"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
        aria-label="صفحه بعد"
      >
        <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
      </button>
    </nav>
  );
}

/* ---------- page ---------- */

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState(null);
  const [list, setList] = useState({ items: [], total: 0, pages: 1, loading: true, error: null });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const listTopRef = useRef(null);
  const lastPage = useRef(Number(params.get('page')) || 1);

  useDocumentTitle(params.get('sale') === '1' ? 'فروش ویژه' : 'محصولات');

  const update = useCallback(
    (updates) => {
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
    },
    [setParams]
  );

  const clearFilters = useCallback(() => {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      FILTER_KEYS.forEach((key) => next.delete(key));
      next.delete('sort');
      next.delete('page');
      return next;
    });
  }, [setParams]);

  useEffect(() => {
    let cancelled = false;
    api('/filters')
      .then((data) => {
        if (!cancelled) setFilters(data);
      })
      .catch(() => {
        if (!cancelled) setFilters({});
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const query = new URLSearchParams();
    FILTER_KEYS.forEach((key) => {
      const value = params.get(key);
      if (value) query.set(key, value);
    });
    const sort = params.get('sort');
    if (sort) query.set('sort', sort);
    const page = Number(params.get('page')) || 1;
    query.set('page', String(page));
    query.set('limit', String(LIMIT));

    let cancelled = false;
    setList((previous) => ({ ...previous, loading: true, error: null }));
    api(`/products?${query.toString()}`)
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
  }, [params, reloadKey]);

  const page = Number(params.get('page')) || 1;
  useEffect(() => {
    if (page > list.pages && !list.loading && list.pages > 0) {
      update({ page: String(list.pages) });
    }
  }, [page, list.pages, list.loading, update]);

  useEffect(() => {
    if (lastPage.current !== page) {
      lastPage.current = page;
      listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [page]);

  const categorySlug = params.get('category');
  const categoryTitle = filters?.categories?.find((category) => category.slug === categorySlug)?.title || categorySlug;
  const pageTitle =
    params.get('sale') === '1' ? 'فروش ویژه' : categoryTitle ? categoryTitle : 'همه محصولات';

  const activeFilters = [];
  if (params.get('q')) activeFilters.push({ key: 'q', label: `جستجو: ${params.get('q')}` });
  if (categoryTitle) activeFilters.push({ key: 'category', label: categoryTitle });
  if (params.get('brand')) {
    const brandName = filters?.brands?.find((brand) => brand.slug === params.get('brand'))?.name || params.get('brand');
    activeFilters.push({ key: 'brand', label: brandName });
  }
  if (params.get('min')) activeFilters.push({ key: 'min', label: `از ${formatNumber(params.get('min'))} تومان` });
  if (params.get('max')) activeFilters.push({ key: 'max', label: `تا ${formatNumber(params.get('max'))} تومان` });
  if (params.get('size')) activeFilters.push({ key: 'size', label: `سایز ${params.get('size')}` });
  if (params.get('color')) activeFilters.push({ key: 'color', label: params.get('color') });
  if (params.get('material')) activeFilters.push({ key: 'material', label: params.get('material') });
  if (params.get('inStock') === '1') activeFilters.push({ key: 'inStock', label: 'فقط موجود' });
  if (params.get('sale') === '1') activeFilters.push({ key: 'sale', label: 'تخفیف‌دار' });

  const filterPanel = (
    <FilterPanel filters={filters} params={params} update={update} onClear={clearFilters} />
  );

  return (
    <div className="container-x py-8 lg:py-10">
      {/* Header */}
      <header className="mb-6">
        <h1 className="section-title">{pageTitle}</h1>
        <p className="mt-1.5 text-[12.5px] text-muted">
          {list.loading ? 'در حال بارگذاری…' : `${formatNumber(list.total)} محصول`}
        </p>
      </header>

      {/* Sticky mobile filters button */}
      <div className="sticky bottom-4 z-30 mb-4 lg:hidden">
        <button
          type="button"
          className="btn-primary mx-auto w-full max-w-xs shadow-pop"
          onClick={() => setMobileFiltersOpen(true)}
          aria-haspopup="dialog"
        >
          <SlidersHorizontal className="h-4 w-4" strokeWidth={1.8} />
          فیلترها
        </button>
      </div>

      <div className="flex items-start gap-8">
        {/* Sidebar */}
        <aside className="hidden w-[260px] shrink-0 lg:block" aria-label="فیلتر محصولات">
          <div className="no-scrollbar sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pe-1">
            {filterPanel}
          </div>
        </aside>

        {/* List */}
        <div ref={listTopRef} className="min-w-0 flex-1 scroll-mt-24">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {activeFilters.map((filter) => (
                <span
                  key={filter.key}
                  className="inline-flex items-center gap-1.5 rounded-full bg-cloud px-3 py-1.5 text-[12px] font-medium text-ink"
                >
                  {filter.label}
                  <button
                    type="button"
                    aria-label={`حذف فیلتر ${filter.label}`}
                    className="rounded-full p-0.5 text-muted transition-colors hover:bg-white hover:text-ink"
                    onClick={() => update({ [filter.key]: null })}
                  >
                    <X className="h-3 w-3" strokeWidth={2} />
                  </button>
                </span>
              ))}
              {activeFilters.length > 1 ? (
                <button type="button" onClick={clearFilters} className="muted-link">
                  حذف همه
                </button>
              ) : null}
            </div>

            <label className="flex items-center gap-2 text-[12px] text-muted">
              <span className="sr-only">مرتب‌سازی</span>
              مرتب‌سازی:
              <select
                className="field w-auto py-2 text-[12px]"
                value={params.get('sort') || 'newest'}
                onChange={(event) => update({ sort: event.target.value })}
                aria-label="مرتب‌سازی محصولات"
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
              title="خطا در دریافت محصولات"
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
              <Pagination
                page={page}
                pages={list.pages}
                onPage={(target) => update({ page: String(target) })}
              />
            </>
          ) : (
            <EmptyState
              icon={PackageSearch}
              title="محصولی یافت نشد"
              description="با تغییر فیلترها یا حذف آن‌ها دوباره تلاش کنید."
              action={
                <button type="button" className="btn-lime" onClick={clearFilters}>
                  حذف فیلترها
                </button>
              }
            />
          )}
        </div>
      </div>

      {/* Mobile filters modal */}
      <Modal open={mobileFiltersOpen} onClose={() => setMobileFiltersOpen(false)} title="فیلترها" size="md">
        <div className="p-5">{filterPanel}</div>
        <div className="sticky bottom-0 border-t border-line bg-white p-4">
          <button type="button" className="btn-primary w-full" onClick={() => setMobileFiltersOpen(false)}>
            مشاهده نتایج
          </button>
        </div>
      </Modal>
    </div>
  );
}
