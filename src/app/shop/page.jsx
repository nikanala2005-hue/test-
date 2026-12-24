import Link from 'next/link';
import { query } from '@/lib/db';
import ProductCard from '@/components/ProductCard';
import SortSelect from '@/components/SortSelect';
import { SearchIcon } from '@/components/Icons';
import { toFa } from '@/lib/format';

export const dynamic = 'force-dynamic';

const PER_PAGE = 9;

const SORTS = {
  popular: 'rating DESC, reviews_count DESC',
  newest: 'id DESC',
  cheapest: 'price ASC',
  expensive: 'price DESC',
  discount: '(compare_price - price) DESC NULLS LAST',
};

export const metadata = {
  title: 'فروشگاه | حالاچین',
};

export default async function ShopPage({ searchParams }) {
  const params = await searchParams;
  const search = String(params.search ?? '').trim();
  const category = String(params.category ?? '').trim();
  const sort = String(params.sort ?? 'popular');
  const page = Math.max(1, Number(params.page) || 1);

  const conditions = ['is_active = true'];
  const values = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(`(name ILIKE $${values.length} OR brand ILIKE $${values.length} OR description ILIKE $${values.length})`);
  }
  if (category) {
    values.push(category);
    conditions.push(`category_slug = $${values.length}`);
  }

  const where = conditions.join(' AND ');
  const order = SORTS[sort] ?? SORTS.popular;

  const [productsResult, countResult, categoriesResult] = await Promise.all([
    query(`SELECT * FROM products WHERE ${where} ORDER BY ${order} LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`, values),
    query(`SELECT COUNT(*)::int AS total FROM products WHERE ${where}`, values),
    query('SELECT slug, name FROM categories ORDER BY sort ASC'),
  ]);

  const products = productsResult.rows;
  const total = countResult.rows[0]?.total ?? 0;
  const categories = categoriesResult.rows;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const activeCategory = categories.find((item) => item.slug === category);

  const buildHref = (overrides = {}) => {
    const next = new URLSearchParams();
    if (search) next.set('search', search);
    if (category) next.set('category', category);
    if (sort !== 'popular') next.set('sort', sort);
    Object.entries(overrides).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '') next.delete(key);
      else next.set(key, String(value));
    });
    const queryString = next.toString();
    return queryString ? `/shop?${queryString}` : '/shop';
  };

  return (
    <div className="shell py-6">
      <nav className="mb-5 flex items-center gap-2 text-[11px] text-muted">
        <Link href="/" className="hover:text-brand">
          خانه
        </Link>
        <span>/</span>
        <span className="font-bold text-ink">{activeCategory ? activeCategory.name : 'فروشگاه'}</span>
      </nav>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-ink sm:text-2xl">
            {activeCategory ? activeCategory.name : search ? `نتایج جستجو برای «${search}»` : 'همه محصولات'}
          </h1>
          <p className="mt-1.5 text-xs text-muted">{toFa(total)} محصول یافت شد</p>
        </div>

        <div className="flex items-center gap-2">
          <form action="/shop" className="relative hidden items-center sm:flex">
            {category ? <input type="hidden" name="category" value={category} /> : null}
            <SearchIcon className="pointer-events-none absolute start-3 h-4 w-4 text-slate-400" />
            <input
              name="search"
              defaultValue={search}
              placeholder="جستجو..."
              aria-label="جستجو در فروشگاه"
              className="field h-10 w-52 ps-9 text-xs"
            />
          </form>
          <SortSelect />
        </div>
      </div>

      <div className="mb-3 flex gap-2 overflow-x-auto pb-1 lg:hidden no-scrollbar">
        <Link
          href={buildHref({ category: null, page: null })}
          className={`chip shrink-0 ${category ? '' : 'chip-active'}`}
        >
          همه محصولات
        </Link>
        {categories.map((item) => (
          <Link
            key={item.slug}
            href={buildHref({ category: item.slug, page: null })}
            className={`chip shrink-0 ${category === item.slug ? 'chip-active' : ''}`}
          >
            {item.name}
          </Link>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
        <aside className="card hidden h-fit p-4 lg:block">
          <h2 className="mb-3 text-xs font-extrabold text-ink">دسته‌بندی‌ها</h2>
          <ul className="space-y-1">
            <li>
              <Link
                href={buildHref({ category: null, page: null })}
                className={`block rounded-lg px-3 py-2 text-xs font-bold transition ${
                  category ? 'text-muted hover:bg-soft hover:text-brand' : 'bg-brand text-white'
                }`}
              >
                همه محصولات
              </Link>
            </li>
            {categories.map((item) => (
              <li key={item.slug}>
                <Link
                  href={buildHref({ category: item.slug, page: null })}
                  className={`block rounded-lg px-3 py-2 text-xs font-bold transition ${
                    category === item.slug ? 'bg-brand text-white' : 'text-muted hover:bg-soft hover:text-brand'
                  }`}
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>

          {(search || category) && (
            <Link href="/shop" className="mt-4 block rounded-lg border border-slate-200 py-2 text-center text-[11px] font-bold text-muted hover:border-brand hover:text-brand">
              حذف همه فیلترها
            </Link>
          )}
        </aside>

        <div>
          {products.length === 0 ? (
            <div className="card flex flex-col items-center justify-center gap-3 p-12 text-center">
              <p className="text-sm font-extrabold text-ink">محصولی با این مشخصات پیدا نشد</p>
              <p className="text-xs text-muted">عبارت جستجو یا دسته‌بندی دیگری را امتحان کنید.</p>
              <Link href="/shop" className="btn-primary mt-2 text-xs">
                مشاهده همه محصولات
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {pages > 1 ? (
            <div className="mt-6 flex items-center justify-center gap-1.5">
              {Array.from({ length: pages }, (_, index) => index + 1).map((pageNumber) => (
                <Link
                  key={pageNumber}
                  href={buildHref({ page: pageNumber })}
                  className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-xs font-bold transition ${
                    pageNumber === page ? 'bg-brand text-white' : 'border border-slate-200 text-muted hover:border-brand hover:text-brand'
                  }`}
                >
                  {toFa(pageNumber)}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
