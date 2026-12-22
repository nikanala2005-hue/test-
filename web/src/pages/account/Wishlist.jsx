import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, RefreshCcw } from 'lucide-react';
import { api } from '../../lib/api.js';
import { toPersianDigits } from '../../lib/format.js';
import { useDocumentTitle } from '../../hooks/useReveal.js';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ProductGridSkeleton } from '../../components/ui/Skeleton.jsx';
import ProductGrid from '../../components/product/ProductGrid.jsx';

export default function Wishlist() {
  useDocumentTitle('علاقه‌مندی‌های من');

  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    api('/account/wishlist')
      .then((data) => {
        setItems(Array.isArray(data) ? data : []);
        setError('');
      })
      .catch((err) => setError(err.message || 'خطا در دریافت علاقه‌مندی‌ها.'));

  useEffect(() => {
    load();
  }, []);

  if (error) {
    return (
      <EmptyState
        icon={RefreshCcw}
        title="خطا در دریافت علاقه‌مندی‌ها"
        description={error}
        action={
          <button type="button" onClick={load} className="btn-outline">
            تلاش مجدد
          </button>
        }
      />
    );
  }

  if (!items) {
    return <ProductGridSkeleton count={4} />;
  }

  if (!items.length) {
    return (
      <EmptyState
        icon={Heart}
        title="لیست علاقه‌مندی‌های شما خالی است"
        description="محصولات مورد علاقه‌تان را با آیکون قلب ذخیره کنید تا بعداً پیداشان کنید."
        action={
          <Link to="/products" className="btn-primary">
            مشاهده محصولات
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="text-[15px] font-bold text-ink">
        علاقه‌مندی‌ها <span className="text-[12px] font-normal text-muted">({toPersianDigits(items.length)})</span>
      </h2>
      <ProductGrid products={items} columns={4} />
    </div>
  );
}
