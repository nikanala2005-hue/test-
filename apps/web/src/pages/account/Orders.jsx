import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PackageOpen, RefreshCw, ShoppingBag } from 'lucide-react';
import { api } from '../../lib/api';
import { formatPrice, formatDateTime, toFa, ORDER_STATUS, PAYMENT_STATUS } from '../../lib/format';

function OrderRow({ order }) {
  const status = ORDER_STATUS[order.status] || { label: order.status, tone: 'muted' };
  const payment = PAYMENT_STATUS[order.paymentStatus] || { label: order.paymentStatus, tone: 'muted' };
  const title = order.firstItem || (order.itemCount ? `${toFa(order.itemCount)} کالا` : 'سفارش');

  return (
    <Link to={`/account/orders/${order.id}`} className="acc-order-row">
      {order.firstImage ? (
        <img className="acc-order-thumb" src={order.firstImage} alt={title} loading="lazy" />
      ) : (
        <div className="acc-order-thumb acc-order-thumb--empty">
          <PackageOpen size={22} />
        </div>
      )}
      <div className="acc-order-info">
        <h3>سفارش {order.orderNumber}</h3>
        <div className="acc-order-meta">
          <span>{formatDateTime(order.createdAt)}</span>
          <span className="dot" />
          <span>{toFa(order.itemCount || 0)} کالا</span>
          <span className="dot" />
          <span>{title}</span>
        </div>
      </div>
      <div className="acc-order-side">
        <span className="acc-order-total">{formatPrice(order.total)}</span>
        <div className="acc-order-badges">
          <span className={`badge badge--${status.tone}`}>{status.label}</span>
          <span className={`badge badge--${payment.tone}`}>{payment.label}</span>
        </div>
      </div>
    </Link>
  );
}

function OrdersSkeleton() {
  return (
    <div className="acc-order-list" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div className="acc-skel" key={i}>
          <div className="skeleton acc-skel-thumb" />
          <div className="acc-skel-lines">
            <div className="skeleton" style={{ width: '38%' }} />
            <div className="skeleton" style={{ width: '62%' }} />
          </div>
          <div className="skeleton" style={{ width: 90, height: 16 }} />
        </div>
      ))}
    </div>
  );
}

export default function AccountOrders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/orders');
      setOrders(data.items || []);
    } catch (err) {
      setError(err.message || 'دریافت سفارش‌ها ناموفق بود.');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2 className="panel-title">سفارش‌های من</h2>
          <p className="panel-sub">تاریخچه و وضعیت سفارش‌های ثبت‌شده شما در اتو درایو.</p>
        </div>
        <div className="acc-head-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'spin' : undefined} />
            به‌روزرسانی
          </button>
        </div>
      </div>

      {loading && <OrdersSkeleton />}

      {!loading && error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="empty">
          <ShoppingBag size={34} />
          <h3>هنوز سفارشی ثبت نکرده‌اید</h3>
          <p>با اولین خرید خود از فروشگاه اتو درایو، سفارش‌ها اینجا نمایش داده می‌شوند.</p>
          <Link to="/shop" className="btn btn--primary" style={{ marginTop: 14 }}>
            رفتن به فروشگاه
          </Link>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="acc-order-list">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </div>
      )}
    </section>
  );
}
