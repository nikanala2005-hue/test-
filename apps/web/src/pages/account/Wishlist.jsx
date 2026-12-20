import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, RefreshCw, Trash2, ShoppingBag } from 'lucide-react';
import { api } from '../../lib/api';
import { useWishlist } from '../../context/WishlistContext';
import { toFa } from '../../lib/format';
import ProductCard from '../../components/ProductCard';

export default function AccountWishlist() {
  const wishlist = useWishlist();
  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [idsReady, setIdsReady] = useState(false);

  useEffect(() => {
    if (wishlist.ids.length > 0) setIdsReady(true);
  }, [wishlist.ids]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/wishlist');
      setItems(data.items || []);
    } catch (err) {
      setError(err.message || 'دریافت علاقه‌مندی‌ها ناموفق بود.');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Keep the page in sync when a product is removed from the wishlist
  // (from the card's heart button or the explicit remove button below).
  useEffect(() => {
    if (!idsReady || !items) return;
    setItems((prev) => prev.filter((product) => wishlist.ids.includes(product.id)));
  }, [wishlist.ids, idsReady]);

  const list = items || [];

  const handleRemove = (product) => {
    wishlist.toggle(product);
  };

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2 className="panel-title">علاقه‌مندی‌های من</h2>
          <p className="panel-sub">{list.length ? `${toFa(list.length)} کالا در لیست شما` : 'کالاهای ذخیره‌شده شما'}</p>
        </div>
        <div className="acc-head-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'spin' : undefined} />
            به‌روزرسانی
          </button>
        </div>
      </div>

      {loading && (
        <div className="product-grid product-grid--4" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <div className="card-skeleton" key={i}>
              <div className="skeleton sk-img" />
              <div className="sk-body">
                <div className="skeleton" style={{ width: '70%' }} />
                <div className="skeleton" style={{ width: '45%' }} />
                <div className="skeleton" style={{ width: '55%', height: 30 }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && list.length === 0 && (
        <div className="empty">
          <Heart size={32} />
          <h3>لیست علاقه‌مندی‌های شما خالی است</h3>
          <p>با زدن آیکن قلب روی هر کالا، آن را برای بعد ذخیره کنید.</p>
          <Link to="/shop" className="btn btn--primary" style={{ marginTop: 14, display: 'inline-flex' }}>
            <ShoppingBag size={16} />
            رفتن به فروشگاه
          </Link>
        </div>
      )}

      {!loading && !error && list.length > 0 && (
        <div className="product-grid product-grid--4">
          {list.map((product) => (
            <div className="acc-cell" key={product.id}>
              <ProductCard product={product} />
              <button type="button" className="acc-cell-remove" onClick={() => handleRemove(product)}>
                <Trash2 size={13} />
                حذف از علاقه‌مندی‌ها
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
