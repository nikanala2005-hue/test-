import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, Trash2, ShoppingBag, Eye } from 'lucide-react';
import { readRecent, clearRecent } from '../../lib/recent';
import { useToast } from '../../context/ToastContext';
import { formatDateTime, toFa } from '../../lib/format';
import ProductCard from '../../components/ProductCard';

export default function AccountRecentlyViewed() {
  const { toast } = useToast();
  const [items, setItems] = useState(() => readRecent());
  const [clearing, setClearing] = useState(false);

  const sorted = useMemo(() => [...items].sort((a, b) => (b.viewedAt || 0) - (a.viewedAt || 0)), [items]);

  const handleClear = () => {
    if (!items.length) return;
    const ok = window.confirm('تمام تاریخچهٔ بازدیدهای اخیر حذف شود؟ این عملیات قابل بازگشت نیست.');
    if (!ok) return;
    setClearing(true);
    try {
      clearRecent();
      setItems([]);
      toast.success('تاریخچهٔ بازدیدها پاک شد.');
    } catch {
      toast.error('پاک کردن تاریخچه ناموفق بود.');
    } finally {
      setClearing(false);
    }
  };

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2 className="panel-title">بازدیدهای اخیر</h2>
          <p className="panel-sub">
            {sorted.length ? `${toFa(sorted.length)} کالا که اخیراً مشاهده کرده‌اید` : 'کالاهایی که اخیراً دیده‌اید'}
          </p>
        </div>
        <div className="acc-head-actions">
          {sorted.length > 0 && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={handleClear} disabled={clearing}>
              <Trash2 size={14} />
              پاک کردن تاریخچه
            </button>
          )}
        </div>
      </div>

      {sorted.length === 0 && (
        <div className="empty">
          <History size={32} />
          <h3>تاریخچهٔ بازدید شما خالی است</h3>
          <p>کالاهایی که در فروشگاه ببینید به‌صورت خودکار اینجا ذخیره می‌شوند (حداکثر ۱۲ کالا).</p>
          <Link to="/shop" className="btn btn--primary" style={{ marginTop: 14, display: 'inline-flex' }}>
            <ShoppingBag size={16} />
            شروع خرید
          </Link>
        </div>
      )}

      {sorted.length > 0 && (
        <>
          <div className="acc-auth-note" style={{ marginBottom: 14 }}>
            <Eye size={13} style={{ verticalAlign: -2 }} /> آخرین بازدید: {formatDateTime(sorted[0].viewedAt)}
          </div>
          <div className="product-grid product-grid--4">
            {sorted.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
