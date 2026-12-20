import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Loader2,
  PackageOpen,
  RefreshCw,
  Truck,
  MapPin,
  CreditCard,
  Ban,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import {
  formatPrice,
  formatDateTime,
  toFa,
  ORDER_STATUS,
  PAYMENT_STATUS,
  SHIPPING_LABELS,
  PAYMENT_LABELS,
} from '../../lib/format';

const FLOW = [
  { key: 'pending', label: ORDER_STATUS.pending.label },
  { key: 'processing', label: ORDER_STATUS.processing.label },
  { key: 'shipped', label: ORDER_STATUS.shipped.label },
  { key: 'delivered', label: ORDER_STATUS.delivered.label },
];

function Timeline({ status }) {
  const currentIndex = FLOW.findIndex((step) => step.key === status);
  if (currentIndex < 0) return null;
  return (
    <div className="acc-steps">
      {FLOW.map((step, index) => {
        const cls = index < currentIndex ? 'is-done' : index === currentIndex ? 'is-current' : '';
        return (
          <div key={step.key} className={`acc-step ${cls}`.trim()}>
            <span className="acc-dot">{index < currentIndex ? <Check size={12} /> : null}</span>
            <strong>{step.label}</strong>
          </div>
        );
      })}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <div className="skeleton" key={i} style={{ height: 44, borderRadius: 10 }} />
      ))}
    </div>
  );
}

export default function AccountOrderDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setNotFound(false);
    try {
      const data = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch (err) {
      if (err.status === 404) setNotFound(true);
      else setError(err.message || 'دریافت اطلاعات سفارش ناموفق بود.');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async () => {
    if (!order || cancelling) return;
    const ok = window.confirm('آیا از لغو این سفارش مطمئن هستید؟ این عملیات قابل بازگشت نیست.');
    if (!ok) return;
    setCancelling(true);
    try {
      await api.post(`/orders/${order.id}/cancel`);
      setOrder((prev) => ({ ...prev, status: 'cancelled' }));
      toast.success('سفارش شما لغو شد.');
    } catch (err) {
      toast.error(err.message || 'لغو سفارش ناموفق بود.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <section className="panel">
        <DetailSkeleton />
      </section>
    );
  }

  if (notFound) {
    return (
      <section className="panel">
        <div className="empty">
          <PackageOpen size={34} />
          <h3>سفارش مورد نظر پیدا نشد</h3>
          <p>ممکن است این سفارش حذف شده باشد یا به حساب دیگری تعلق داشته باشد.</p>
          <Link to="/account/orders" className="btn btn--primary" style={{ marginTop: 14 }}>
            بازگشت به سفارش‌ها
          </Link>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel">
        <div className="alert alert--error" role="alert">
          {error}
        </div>
        <div className="acc-head-actions" style={{ marginTop: 14 }}>
          <button type="button" className="btn btn--ghost btn--sm" onClick={load}>
            <RefreshCw size={14} />
            تلاش دوباره
          </button>
          <Link to="/account/orders" className="btn btn--ghost btn--sm">
            بازگشت به سفارش‌ها
          </Link>
        </div>
      </section>
    );
  }

  const status = ORDER_STATUS[order.status] || { label: order.status, tone: 'muted' };
  const payment = PAYMENT_STATUS[order.paymentStatus] || { label: order.paymentStatus, tone: 'muted' };
  const items = order.items || [];
  const customer = order.customer || {};

  return (
    <>
      <section className="panel">
        <div className="panel-head">
          <div>
            <div className="acc-order-number">
              <PackageOpen size={17} />
              سفارش <code>{order.orderNumber}</code>
            </div>
            <p className="panel-sub">ثبت‌شده در {formatDateTime(order.createdAt)}</p>
          </div>
          <div className="acc-head-actions">
            <span className={`badge badge--${status.tone}`}>{status.label}</span>
            <span className={`badge badge--${payment.tone}`}>{payment.label}</span>
          </div>
        </div>

        {order.status === 'cancelled' ? (
          <div className="alert alert--error" role="status">
            <span className="acc-cancel-note">
              <Ban size={16} />
              این سفارش لغو شده است.
            </span>
          </div>
        ) : (
          <>
            <Timeline status={order.status} />
            {order.trackingCode && (
              <div className="acc-track" style={{ marginTop: 16 }}>
                <Truck size={15} />
                کد رهگیری مرسوله:
                <code>{toFa(order.trackingCode)}</code>
              </div>
            )}
            {order.status === 'pending' && (
              <div className="acc-head-actions" style={{ marginTop: 16 }}>
                <button type="button" className="btn btn--ghost btn--sm" onClick={handleCancel} disabled={cancelling}>
                  {cancelling ? <Loader2 className="spin" size={14} /> : <Ban size={14} />}
                  {cancelling ? 'در حال لغو…' : 'لغو سفارش'}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <div className="acc-detail">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2 className="panel-title">اقلام سفارش</h2>
              <p className="panel-sub">{toFa(order.itemCount || items.length)} کالا در این سفارش</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>کالا</th>
                  <th>قیمت واحد</th>
                  <th>تعداد</th>
                  <th>جمع</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="cell-product">
                        {item.image ? (
                          <img src={item.image} alt={item.name} loading="lazy" />
                        ) : (
                          <div className="acc-order-thumb--empty">
                            <PackageOpen size={16} />
                          </div>
                        )}
                        <div>
                          <div>{item.name}</div>
                          <div className="muted" style={{ fontSize: 10.5, direction: 'ltr', textAlign: 'right' }}>
                            {item.sku}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{formatPrice(item.price)}</td>
                    <td>{toFa(item.quantity)}</td>
                    <td>
                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={4}>
                      <div className="empty">هیچ قلم کالایی برای این سفارش ثبت نشده است.</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div>
          <section className="panel">
            <div className="panel-head">
              <h2 className="panel-title">خلاصه پرداخت</h2>
            </div>
            <div className="summary-row">
              <span>جمع کالاها</span>
              <strong>{formatPrice(order.subtotal)}</strong>
            </div>
            {order.discount > 0 && (
              <div className="summary-row">
                <span>تخفیف</span>
                <strong style={{ color: '#1a7f45' }}>{formatPrice(order.discount)}</strong>
              </div>
            )}
            <div className="summary-row">
              <span>هزینه ارسال</span>
              <strong>{order.shippingCost > 0 ? formatPrice(order.shippingCost) : 'رایگان'}</strong>
            </div>
            <div className="summary-total">
              <span>مبلغ کل</span>
              <span style={{ color: 'var(--red)' }}>{formatPrice(order.total)}</span>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2 className="panel-title">اطلاعات ارسال و پرداخت</h2>
            </div>
            <div className="acc-info-grid">
              <div>
                <span>
                  <Truck size={12} style={{ verticalAlign: -2, marginLeft: 4 }} /> روش ارسال
                </span>
                <strong>{SHIPPING_LABELS[order.shippingMethod] || order.shippingMethod || '—'}</strong>
              </div>
              <div>
                <span>
                  <CreditCard size={12} style={{ verticalAlign: -2, marginLeft: 4 }} /> روش پرداخت
                </span>
                <strong>{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod || '—'}</strong>
              </div>
            </div>
            <div className="hr" />
            <div className="acc-info-grid">
              <div>
                <span>
                  <MapPin size={12} style={{ verticalAlign: -2, marginLeft: 4 }} /> گیرنده
                </span>
                <strong>
                  {customer.firstName ? `${customer.firstName} ${customer.lastName || ''}`.trim() : '—'}
                </strong>
              </div>
              <div>
                <span>شماره تماس</span>
                <strong dir="ltr" style={{ textAlign: 'right' }}>
                  {toFa(customer.phone || '—')}
                </strong>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <span>نشانی</span>
                <strong>
                  {customer.address
                    ? `${customer.province ? `${customer.province}، ` : ''}${
                        customer.city ? `${customer.city}، ` : ''
                      }${customer.address}`
                    : '—'}
                </strong>
              </div>
              {customer.postalCode && (
                <div>
                  <span>کد پستی</span>
                  <strong dir="ltr" style={{ textAlign: 'right' }}>
                    {toFa(customer.postalCode)}
                  </strong>
                </div>
              )}
              {customer.note && (
                <div>
                  <span>یادداشت سفارش</span>
                  <strong>{customer.note}</strong>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <div style={{ marginTop: 4 }}>
        <Link to="/account/orders" className="btn btn--ghost btn--sm">
          <ArrowRight size={14} />
          بازگشت به فهرست سفارش‌ها
        </Link>
      </div>
    </>
  );
}
