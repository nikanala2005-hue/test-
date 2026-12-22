import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { formatNumber, formatPrice, toPersianDigits } from '../../lib/format.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useDocumentTitle } from '../../hooks/useReveal.js';

export default function AdminProducts() {
  useDocumentTitle('مدیریت محصولات');
  const { push } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [term, setTerm] = useState('');
  const [error, setError] = useState('');

  const load = async (search = '') => {
    setLoading(true);
    try {
      const data = await api(`/admin/products?q=${encodeURIComponent(search)}`);
      setProducts(data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => load(term), 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term]);

  const remove = async (product) => {
    if (!window.confirm(`محصول «${product.name}» حذف شود؟ این کار قابل بازگشت نیست.`)) return;
    try {
      await api(`/admin/products/${product.id}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((item) => item.id !== product.id));
      push({ title: 'محصول حذف شد', description: product.name });
    } catch (err) {
      push({ title: 'حذف انجام نشد', description: err.message, variant: 'error' });
    }
  };

  const stockOf = (product) => product.sizes.reduce((sum, size) => sum + size.stock, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[17px] font-extrabold text-ink">محصولات</h1>
          <p className="text-[11px] text-muted">{formatNumber(products.length)} محصول ثبت شده است</p>
        </div>
        <Link to="/admin/products/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          افزودن محصول
        </Link>
      </div>

      <div className="flex items-center gap-2 rounded-[6px] border border-line bg-white px-3">
        <Search className="h-4 w-4 text-muted" strokeWidth={1.7} />
        <input
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="جستجو بر اساس نام محصول…"
          aria-label="جستجوی محصول"
          className="w-full bg-transparent py-2.5 text-[12.5px] focus:outline-none"
        />
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-[12px] text-red-600">{error}</div>
      ) : null}

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : products.length ? (
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <table className="w-full text-right">
            <thead className="bg-offwhite text-[11px] text-muted">
              <tr>
                <th className="px-3 py-2.5 font-medium">محصول</th>
                <th className="hidden px-3 py-2.5 font-medium sm:table-cell">برند</th>
                <th className="px-3 py-2.5 font-medium">قیمت</th>
                <th className="hidden px-3 py-2.5 font-medium md:table-cell">موجودی</th>
                <th className="hidden px-3 py-2.5 font-medium lg:table-cell">برچسب‌ها</th>
                <th className="px-3 py-2.5 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((product) => (
                <tr key={product.id} className="text-[12px]">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={product.images?.[0]}
                        alt={product.name}
                        className="h-11 w-9 shrink-0 rounded-[4px] bg-cloud object-cover"
                      />
                      <div className="min-w-0">
                        <p className="line-clamp-1 font-semibold text-ink">{product.name}</p>
                        <p className="text-[10.5px] text-muted">{product.category?.title}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-3 py-2.5 text-muted sm:table-cell">{product.brand?.name}</td>
                  <td className="px-3 py-2.5">
                    <span className="font-semibold text-ink">{formatPrice(product.price)}</span>
                    {product.comparePrice ? (
                      <span className="mt-0.5 block text-[10px] text-muted line-through">
                        {formatPrice(product.comparePrice)}
                      </span>
                    ) : null}
                  </td>
                  <td className="hidden px-3 py-2.5 md:table-cell">
                    <span className={stockOf(product) === 0 ? 'text-red-500' : 'text-ink'}>
                      {toPersianDigits(stockOf(product))}
                    </span>
                  </td>
                  <td className="hidden px-3 py-2.5 lg:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {product.isNew ? <span className="rounded bg-offwhite px-1.5 py-0.5 text-[10px]">جدید</span> : null}
                      {product.isBestseller ? (
                        <span className="rounded bg-offwhite px-1.5 py-0.5 text-[10px]">پرفروش</span>
                      ) : null}
                      {product.isFeatured ? (
                        <span className="rounded bg-offwhite px-1.5 py-0.5 text-[10px]">ویژه</span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/admin/products/${product.id}`}
                        aria-label={`ویرایش ${product.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-[5px] text-ink hover:bg-offwhite"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.7} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(product)}
                        aria-label={`حذف ${product.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-[5px] text-muted hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center">
          <p className="text-[13px] font-semibold text-ink">محصولی یافت نشد</p>
          <p className="mt-1 text-[11.5px] text-muted">عبارت جستجو را تغییر دهید یا محصول جدیدی اضافه کنید.</p>
        </div>
      )}
    </div>
  );
}
