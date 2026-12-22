import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, PackageSearch } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { api } from '../lib/api.js';
import { formatNumber } from '../lib/format.js';
import { useDocumentTitle } from '../hooks/useReveal.js';

export default function Brands() {
  const [brands, setBrands] = useState(null);
  const [error, setError] = useState(null);

  useDocumentTitle('برندها');

  const load = () => {
    setError(null);
    setBrands(null);
    api('/brands')
      .then((data) => setBrands(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="container-x py-8 lg:py-12">
      {/* Hero */}
      <header className="mb-8 text-center lg:mb-12">
        <h1 className="section-title text-[26px] sm:text-[32px]">برندها</h1>
        <p className="mx-auto mt-2 max-w-md text-[13px] leading-6 text-muted">
          برندهای محبوب کفش ورزشی را یک‌جا ببینید؛ روی هر برند کلیک کنید تا محصولات آن را ببینید.
        </p>
      </header>

      {error ? (
        <EmptyState
          icon={PackageSearch}
          title="خطا در دریافت برندها"
          description={error}
          action={
            <button type="button" className="btn-outline" onClick={load}>
              تلاش دوباره
            </button>
          }
        />
      ) : brands === null ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="card p-6">
              <Skeleton className="mx-auto h-5 w-2/3" />
              <Skeleton className="mx-auto mt-3 h-3 w-1/3" />
            </div>
          ))}
        </div>
      ) : brands.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="برندی یافت نشد"
          description="در حال حاضر برندی برای نمایش وجود ندارد."
          action={
            <Link to="/products" className="btn-lime">
              مشاهده همه محصولات
            </Link>
          }
        />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {brands.map((brand) => (
            <li key={brand.slug}>
              <Link
                to={`/products?brand=${encodeURIComponent(brand.slug)}`}
                className="group flex h-full flex-col items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-4 py-8 text-center transition-all duration-200 hover:-translate-y-1 hover:border-ink hover:shadow-pop"
                aria-label={`محصولات برند ${brand.name}`}
              >
                <span className="text-[15px] font-extrabold uppercase tracking-wide text-ink sm:text-[17px]">
                  {brand.name}
                </span>
                <span className="text-[11.5px] text-muted">
                  {formatNumber(brand.count)} محصول
                </span>
                <span className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium text-muted opacity-0 transition-all duration-200 group-hover:opacity-100">
                  مشاهده محصولات
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
