import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, PackageSearch, LayoutGrid, Grid3x3 } from 'lucide-react';
import { api, qs } from '../lib/api';
import { getBrands, getCategories, getVehicles } from '../lib/catalog';
import { toFa, formatNumber } from '../lib/format';
import ProductCard from '../components/ProductCard';
import QuickView from '../components/QuickView';
import Seo from '../components/Seo';
import { ProductSkeleton } from '../components/ProductRow';

const SORT_OPTIONS = [
  { value: 'relevance', label: 'پیشنهاد اتو درایو' },
  { value: 'newest', label: 'جدیدترین' },
  { value: 'price_asc', label: 'ارزان‌ترین' },
  { value: 'price_desc', label: 'گران‌ترین' },
  { value: 'popular', label: 'پرفروش‌ترین' },
  { value: 'rating', label: 'بیشترین امتیاز' },
  { value: 'discount', label: 'بیشترین تخفیف' },
];

function VehicleFilter({ vehicles, value, year, onChange }) {
  const [make, model] = (value || '').split('|');
  const models = vehicles.find((v) => v.make === make)?.models ?? [];
  const active = models.find((m) => m.model === model);
  const years = active
    ? Array.from({ length: active.yearTo - active.yearFrom + 1 }, (_, i) => active.yearTo - i)
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <select
        className="select"
        style={{ height: 38, fontSize: 12 }}
        value={make || ''}
        onChange={(e) => onChange(e.target.value ? `${e.target.value}|` : '', '')}
        aria-label="برند خودرو"
      >
        <option value="">برند خودرو</option>
        {vehicles.map((v) => (
          <option key={v.make} value={v.make}>
            {v.make}
          </option>
        ))}
      </select>
      <select
        className="select"
        style={{ height: 38, fontSize: 12 }}
        value={model || ''}
        disabled={!make}
        onChange={(e) => onChange(e.target.value ? `${make}|${e.target.value}` : '', '')}
        aria-label="مدل خودرو"
      >
        <option value="">مدل خودرو</option>
        {models.map((m) => (
          <option key={m.model} value={m.model}>
            {m.model}
          </option>
        ))}
      </select>
      <select
        className="select"
        style={{ height: 38, fontSize: 12 }}
        value={year || ''}
        disabled={!model}
        onChange={(e) => onChange(value, e.target.value)}
        aria-label="سال ساخت"
      >
        <option value="">سال ساخت</option>
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1, page: 1 });
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quick, setQuick] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceDraft, setPriceDraft] = useState({ min: params.get('minPrice') || '', max: params.get('maxPrice') || '' });
  const [searchDraft, setSearchDraft] = useState(params.get('search') || '');

  const search = params.get('search') || '';
  const category = params.get('category') || '';
  const brandList = (params.get('brand') || '').split(',').filter(Boolean);
  const vehicle = params.get('vehicle') || '';
  const year = params.get('year') || '';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const inStock = params.get('inStock') === '1';
  const rating = params.get('rating') || '';
  const discounted = params.get('discounted') === '1';
  const sort = params.get('sort') || 'relevance';
  const page = Number(params.get('page') || 1);
  const view = params.get('view') || '4';

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === '' || value === null || value === undefined || (Array.isArray(value) && !value.length)) next.delete(key);
    else next.set(key, Array.isArray(value) ? value.join(',') : String(value));
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
    getBrands().then(setBrands).catch(() => {});
    getVehicles().then(setVehicles).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get(
        `/products${qs({
          search,
          category,
          brand: brandList.join(','),
          vehicle,
          year,
          minPrice,
          maxPrice,
          inStock: inStock ? '1' : '',
          rating,
          discounted: discounted ? '1' : '',
          sort,
          page,
          limit: 12,
        })}`
      )
      .then((data) => {
        if (cancelled) return;
        setProducts(data.items);
        setMeta({ total: data.total, pages: data.pages, page: data.page });
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [search, category, brandList.join(','), vehicle, year, minPrice, maxPrice, inStock, rating, discounted, sort, page]);

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  useEffect(() => {
    if (searchDraft === search) return;
    const timer = setTimeout(() => setParam('search', searchDraft), 350);
    return () => clearTimeout(timer);
  }, [searchDraft]);

  const toggleBrand = (slug) => {
    const next = brandList.includes(slug) ? brandList.filter((b) => b !== slug) : [...brandList, slug];
    setParam('brand', next);
  };

  const activeCategory = categories.find((c) => c.slug === category);
  const activeBrands = brands.filter((b) => brandList.includes(b.slug));
  const [vehicleMake, vehicleModel] = vehicle.split('|');

  const activeChips = useMemo(() => {
    const chips = [];
    if (search) chips.push({ label: `جستجو: ${search}`, clear: () => setParam('search', '') });
    if (activeCategory) chips.push({ label: activeCategory.name, clear: () => setParam('category', '') });
    activeBrands.forEach((b) => chips.push({ label: b.name, clear: () => toggleBrand(b.slug) }));
    if (vehicleMake && vehicleModel) chips.push({ label: `خودرو: ${vehicleMake} ${vehicleModel}`, clear: () => setParam('vehicle', '') });
    if (year) chips.push({ label: `سال ${year}`, clear: () => setParam('year', '') });
    if (minPrice) chips.push({ label: `از ${formatNumber(minPrice)} تومان`, clear: () => setParam('minPrice', '') });
    if (maxPrice) chips.push({ label: `تا ${formatNumber(maxPrice)} تومان`, clear: () => setParam('maxPrice', '') });
    if (inStock) chips.push({ label: 'فقط موجود', clear: () => setParam('inStock', '') });
    if (rating) chips.push({ label: `امتیاز ${rating}+`, clear: () => setParam('rating', '') });
    if (discounted) chips.push({ label: 'تخفیف‌دار', clear: () => setParam('discounted', '') });
    return chips;
  }, [search, category, brandList.join(','), vehicle, year, minPrice, maxPrice, inStock, rating, discounted]);

  const clearAll = () => setParams(new URLSearchParams(), { replace: true });

  return (
    <>
      <Seo
        title={activeCategory ? activeCategory.name : 'فروشگاه قطعات خودرو'}
        description="خرید آنلاین قطعات یدکی و لوازم خودرو با فیلتر بر اساس دسته‌بندی، برند، خودرو و قیمت."
      />

      <div className="page-head">
        <div className="container">
          <h1>{activeCategory ? activeCategory.name : 'فروشگاه قطعات خودرو'}</h1>
          <div className="breadcrumb">
            <Link to="/">خانه</Link>
            <span>/</span>
            <Link to="/shop">فروشگاه</Link>
            {activeCategory && (
              <>
                <span>/</span>
                <span>{activeCategory.name}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="container">
        <div className="shop-layout">
          <aside className={`filters ${filtersOpen ? 'is-open' : ''}`} style={filtersOpen ? {} : undefined}>
            <div className="filter-group" style={{ paddingTop: 0 }}>
              <div className="filter-title">
                جستجو در نتایج
                <button type="button" className="mobile-only" onClick={() => setFiltersOpen(false)} aria-label="بستن فیلترها">
                  <X size={16} />
                </button>
              </div>
              <input
                className="input"
                style={{ height: 40, fontSize: 12 }}
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                placeholder="نام محصول یا کد…"
                aria-label="جستجو در نتایج"
              />
            </div>

            <div className="filter-group">
              <div className="filter-title">دسته‌بندی</div>
              <div className="filter-scroll">
                <label className="check">
                  <input type="radio" name="category" checked={!category} onChange={() => setParam('category', '')} />
                  همه دسته‌بندی‌ها
                </label>
                {categories.map((cat) => (
                  <label className="check" key={cat.id}>
                    <input
                      type="radio"
                      name="category"
                      checked={category === cat.slug}
                      onChange={() => setParam('category', cat.slug)}
                    />
                    {cat.name}
                    <span className="count">{toFa(cat.productCount)}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <div className="filter-title">برند</div>
              <div className="filter-scroll">
                {brands.map((brand) => (
                  <label className="check" key={brand.id}>
                    <input type="checkbox" checked={brandList.includes(brand.slug)} onChange={() => toggleBrand(brand.slug)} />
                    {brand.name}
                    <span className="count">{toFa(brand.productCount)}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <div className="filter-title">خودروی من</div>
              <VehicleFilter
                vehicles={vehicles}
                value={vehicle}
                year={year}
                onChange={(nextVehicle, nextYear) => {
                  const next = new URLSearchParams(params);
                  if (nextVehicle && nextVehicle.endsWith('|')) {
                    next.set('vehicle', nextVehicle.slice(0, -1));
                    next.delete('year');
                  } else if (nextVehicle) next.set('vehicle', nextVehicle);
                  else next.delete('vehicle');
                  if (nextYear) next.set('year', nextYear);
                  else next.delete('year');
                  next.delete('page');
                  setParams(next, { replace: true });
                }}
              />
            </div>

            <div className="filter-group">
              <div className="filter-title">محدوده قیمت (تومان)</div>
              <div className="price-inputs">
                <input
                  type="number"
                  placeholder="از"
                  value={priceDraft.min}
                  onChange={(e) => setPriceDraft((p) => ({ ...p, min: e.target.value }))}
                  aria-label="حداقل قیمت"
                />
                <input
                  type="number"
                  placeholder="تا"
                  value={priceDraft.max}
                  onChange={(e) => setPriceDraft((p) => ({ ...p, max: e.target.value }))}
                  aria-label="حداکثر قیمت"
                />
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                style={{ width: '100%', marginTop: 8 }}
                onClick={() => {
                  const next = new URLSearchParams(params);
                  if (priceDraft.min) next.set('minPrice', priceDraft.min);
                  else next.delete('minPrice');
                  if (priceDraft.max) next.set('maxPrice', priceDraft.max);
                  else next.delete('maxPrice');
                  next.delete('page');
                  setParams(next, { replace: true });
                }}
              >
                اعمال قیمت
              </button>
            </div>

            <div className="filter-group">
              <div className="filter-title">سایر فیلترها</div>
              <label className="check">
                <input type="checkbox" checked={inStock} onChange={(e) => setParam('inStock', e.target.checked ? '1' : '')} />
                فقط کالاهای موجود
              </label>
              <label className="check">
                <input type="checkbox" checked={discounted} onChange={(e) => setParam('discounted', e.target.checked ? '1' : '')} />
                فقط تخفیف‌دار
              </label>
              <div style={{ marginTop: 6 }}>
                {[4, 3, 2].map((r) => (
                  <label className="check" key={r}>
                    <input type="radio" name="rating" checked={rating === String(r)} onChange={() => setParam('rating', String(r))} />
                    {toFa(r)} ستاره و بالاتر
                  </label>
                ))}
                {rating && (
                  <button type="button" className="link-more" onClick={() => setParam('rating', '')} style={{ fontSize: 11 }}>
                    حذف فیلتر امتیاز
                  </button>
                )}
              </div>
            </div>

            <button type="button" className="btn btn--ghost btn--sm" style={{ width: '100%' }} onClick={clearAll}>
              حذف همه فیلترها
            </button>
          </aside>

          <div>
            <div className="shop-toolbar">
              <div className="result-count">
                <strong>{toFa(meta.total)}</strong> محصول یافت شد
                {vehicleMake && vehicleModel && <span> برای {vehicleMake} {vehicleModel}</span>}
              </div>
              <div className="toolbar-right">
                <button type="button" className="btn btn--ghost btn--sm mobile-only" onClick={() => setFiltersOpen(true)}>
                  <SlidersHorizontal size={14} /> فیلترها
                </button>
                <select className="sort-select" value={sort} onChange={(e) => setParam('sort', e.target.value)} aria-label="مرتب‌سازی">
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="view-toggle">
                  <button
                    type="button"
                    className={`view-btn ${view === '4' ? 'is-active' : ''}`}
                    onClick={() => setParam('view', '4')}
                    aria-label="نمایش چهار ستونه"
                  >
                    <LayoutGrid size={15} />
                  </button>
                  <button
                    type="button"
                    className={`view-btn ${view === '3' ? 'is-active' : ''}`}
                    onClick={() => setParam('view', '3')}
                    aria-label="نمایش سه ستونه"
                  >
                    <Grid3x3 size={15} />
                  </button>
                </div>
              </div>
            </div>

            {activeChips.length > 0 && (
              <div className="active-chips">
                {activeChips.map((chip) => (
                  <span className="chip" key={chip.label}>
                    {chip.label}
                    <button type="button" onClick={chip.clear} aria-label="حذف فیلتر">
                      <X size={11} />
                    </button>
                  </span>
                ))}
                <button type="button" className="chip" onClick={clearAll} style={{ background: '#f4f4f4', color: '#666', borderColor: '#e8e8e8' }}>
                  پاک کردن همه
                </button>
              </div>
            )}

            {loading ? (
              <div className={`product-grid ${view === '3' ? 'product-grid--3' : 'product-grid--4'}`}>
                <ProductSkeleton count={8} />
              </div>
            ) : products.length === 0 ? (
              <div className="panel" style={{ textAlign: 'center', padding: '46px 20px' }}>
                <PackageSearch size={34} style={{ color: '#d5d5d5', marginBottom: 10 }} />
                <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 6 }}>محصولی با این فیلترها پیدا نشد</h3>
                <p className="muted" style={{ fontSize: 12.5, marginBottom: 14 }}>
                  فیلترها را تغییر دهید یا همه محصولات را ببینید.
                </p>
                <button type="button" className="btn btn--primary btn--sm" onClick={clearAll}>
                  نمایش همه محصولات
                </button>
              </div>
            ) : (
              <div className={`product-grid ${view === '3' ? 'product-grid--3' : 'product-grid--4'}`}>
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} onQuickView={setQuick} />
                ))}
              </div>
            )}

            {meta.pages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  className="page-btn"
                  disabled={page <= 1}
                  onClick={() => setParam('page', page - 1)}
                  aria-label="صفحه قبل"
                >
                  ›
                </button>
                {Array.from({ length: meta.pages }).map((_, i) => (
                  <button
                    type="button"
                    key={i}
                    className={`page-btn ${page === i + 1 ? 'is-active' : ''}`}
                    onClick={() => setParam('page', i + 1)}
                  >
                    {toFa(i + 1)}
                  </button>
                ))}
                <button
                  type="button"
                  className="page-btn"
                  disabled={page >= meta.pages}
                  onClick={() => setParam('page', page + 1)}
                  aria-label="صفحه بعد"
                >
                  ‹
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {quick && <QuickView product={quick} onClose={() => setQuick(null)} />}
    </>
  );
}
