import { useCallback, useEffect, useState } from 'react';
import {
  ShoppingCart,
  Search,
  X,
  RefreshCw,
  AlertTriangle,
  Loader2,
  Save,
  MapPin,
  Truck,
  CreditCard,
  Eye,
  ImageOff,
  Package,
} from 'lucide-react';
import { api, qs } from '../../lib/api';
import { toFa, formatNumber, formatPrice, formatDateTime, ORDER_STATUS, PAYMENT_STATUS, SHIPPING_LABELS, PAYMENT_LABELS } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const STATUS_TABS = [{ value: '', label: 'همه' }, ...Object.entries(ORDER_STATUS).map(([value, s]) => ({ value, label: s.label }))];

function DetailRow({ k, v }) {
  return (
    <div className="adm-detail-item">
      <span className="k">{k}</span>
      <span className="v">{v || '—'}</span>
    </div>
  );
}

function OrderDetailModal({ orderId, onClose, onUpdated }) {
  const { toast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get(`/admin/orders/${orderId}`);
      setOrder(data.order);
      setStatus(data.order.status);
      setPaymentStatus(data.order.payment_status);
      setTrackingCode(data.order.tracking_code || '');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const body = {};
      if (status !== order.status) body.status = status;
      if (paymentStatus !== order.payment_status) body.paymentStatus = paymentStatus;
      if (trackingCode.trim() !== (order.tracking_code || '')) body.trackingCode = trackingCode.trim();
      if (!Object.keys(body).length) {
        toast.info('تغییری برای ذخیره وجود ندارد.');
        return;
      }
      const data = await api.patch(`/admin/orders/${order.id}`, body);
      toast.success('وضعیت سفارش با موفقیت به‌روزرسانی شد.');
      onUpdated(data.order);
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const subtotal = Number(order?.subtotal) || 0;
  const discount = Number(order?.discount) || 0;
  const shipping = Number(order?.shipping_cost) || 0;
  const total = Number(order?.total) || 0;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal adm-modal">
        <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">
          <X size={16} />
        </button>
        <div className="adm-modal-title">
          جزئیات سفارش #{order ? toFa(order.order_number) : toFa(orderId)}
        </div>
        <div className="adm-modal-sub">مشخصات مشتری، اقلام سفارش و مدیریت وضعیت</div>

        {loading && (
          <div style={{ padding: 30, textAlign: 'center' }}>
            <Loader2 size={26} className="spin" style={{ color: 'var(--red)' }} />
          </div>
        )}
        {error && (
          <div className="alert alert--error" style={{ marginTop: 14 }}>
            <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
          </div>
        )}

        {order && !loading && (
          <>
            <div className="adm-detail-grid" style={{ marginTop: 18 }}>
              <DetailRow k="مشتری" v={`${order.first_name || ''} ${order.last_name || ''}`.trim()} />
              <DetailRow k="شماره تماس" v={toFa(order.phone)} />
              <DetailRow k="ایمیل" v={order.email} />
              <DetailRow k="استان / شهر" v={`${order.province || '—'} / ${order.city || '—'}`} />
              <DetailRow k="کد پستی" v={toFa(order.postal_code)} />
              <DetailRow k="تاریخ ثبت" v={formatDateTime(order.created_at)} />
            </div>

            <div className="adm-detail-item" style={{ marginTop: 10 }}>
              <span className="k">
                <MapPin size={12} style={{ verticalAlign: '-2px' }} /> نشانی کامل
              </span>
              <span className="v" style={{ fontWeight: 500 }}>
                {order.address || '—'}
              </span>
            </div>
            {order.note && (
              <div className="adm-detail-item" style={{ marginTop: 10 }}>
                <span className="k">یادداشت مشتری</span>
                <span className="v" style={{ fontWeight: 500 }}>
                  {order.note}
                </span>
              </div>
            )}

            <div className="hr" />

            <div className="panel-title" style={{ marginBottom: 10 }}>
              <Package size={15} style={{ verticalAlign: '-3px', color: 'var(--red)' }} /> اقلام سفارش
            </div>
            {order.items?.length ? (
              order.items.map((it) => (
                <div className="adm-item-row" key={it.id}>
                  {it.image ? <img src={it.image} alt={it.name} /> : <span className="adm-thumb"><ImageOff size={15} /></span>}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="n">{it.name}</div>
                    <div className="s" dir="ltr" style={{ textAlign: 'right' }}>
                      {it.sku} — {formatNumber(it.price)} تومان
                    </div>
                  </div>
                  <div className="adm-totals adm-num">
                    {formatNumber(it.quantity)} × {formatNumber(it.price)} = {formatPrice(it.price * it.quantity)}
                  </div>
                </div>
              ))
            ) : (
              <div className="empty">قلمی برای این سفارش ثبت نشده است.</div>
            )}

            <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{ minWidth: 240 }}>
                <div className="adm-summary-line">
                  <span>جمع اقلام</span>
                  <strong className="adm-num">{formatPrice(subtotal)}</strong>
                </div>
                {discount > 0 && (
                  <div className="adm-summary-line">
                    <span>تخفیف {order.coupon_code ? `(${order.coupon_code})` : ''}</span>
                    <strong className="adm-num" style={{ color: '#b3261e' }}>
                      −{formatPrice(discount)}
                    </strong>
                  </div>
                )}
                <div className="adm-summary-line">
                  <span>
                    <Truck size={12} style={{ verticalAlign: '-2px' }} /> {SHIPPING_LABELS[order.shipping_method] || 'هزینه ارسال'}
                  </span>
                  <strong className="adm-num">{formatPrice(shipping)}</strong>
                </div>
                <div className="adm-summary-line is-total">
                  <span>مبلغ کل</span>
                  <span className="adm-num">{formatPrice(total)}</span>
                </div>
              </div>
            </div>

            <div className="hr" />

            <div className="form-grid">
              <div className="field">
                <label>وضعیت سفارش</label>
                <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                  {Object.entries(ORDER_STATUS).map(([key, s]) => (
                    <option key={key} value={key}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>وضعیت پرداخت</label>
                <select className="select" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
                  {Object.entries(PAYMENT_STATUS).map(([key, s]) => (
                    <option key={key} value={key}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>کد رهگیری مرسوله</label>
                <input className="input" value={trackingCode} onChange={(e) => setTrackingCode(e.target.value)} dir="ltr" placeholder="مثلاً 1234567890" />
              </div>
              <div className="field">
                <label>روش پرداخت</label>
                <input className="input" value={PAYMENT_LABELS[order.payment_method] || order.payment_method || '—'} disabled />
              </div>
            </div>

            <div className="adm-form-foot">
              <button type="button" className="btn btn--primary" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 size={15} className="spin" /> : <Save size={15} />}
                ذخیره تغییرات
              </button>
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                بستن
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get(`/admin/orders${qs({ status, search })}`);
      setItems(data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleUpdated = (updated) => {
    setItems((prev) => prev.map((o) => (o.id === updated.id ? { ...o, status: updated.status, paymentStatus: updated.payment_status, trackingCode: updated.tracking_code } : o)));
  };

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>
            <ShoppingCart size={20} /> مدیریت سفارش‌ها
          </h1>
          <p>{formatNumber(items.length)} سفارش در نتایج فعلی</p>
        </div>
      </div>

      <div className="adm-tabs adm-tabs-scroll">
        {STATUS_TABS.map((t) => (
          <button key={t.value} type="button" className={`adm-tab${status === t.value ? ' is-active' : ''}`} onClick={() => setStatus(t.value)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="adm-toolbar">
        <div className="adm-search">
          <Search size={15} />
          <input className="input" placeholder="جستجو: شماره سفارش، نام مشتری یا شماره تماس…" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'spin' : ''} /> به‌روزرسانی
        </button>
      </div>

      {error && (
        <div className="alert alert--error adm-sk-block">
          <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
        </div>
      )}

      {loading ? (
        <div className="panel">
          {Array.from({ length: 5 }).map((_, i) => (
            <div className="skeleton adm-sk-line" key={i} style={{ width: `${90 - i * 6}%` }} />
          ))}
        </div>
      ) : (
        <div className="panel">
          {items.length === 0 ? (
            <div className="empty">
              <ShoppingCart size={30} />
              <h3>سفارشی یافت نشد</h3>
              فیلتر وضعیت یا عبارت جستجو را تغییر دهید.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>شماره سفارش</th>
                    <th>مشتری</th>
                    <th>تلفن</th>
                    <th>شهر</th>
                    <th>مبلغ</th>
                    <th>وضعیت</th>
                    <th>پرداخت</th>
                    <th>تاریخ</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((o) => {
                    const st = ORDER_STATUS[o.status] || { label: o.status, tone: 'muted' };
                    const pay = PAYMENT_STATUS[o.paymentStatus] || { label: o.paymentStatus, tone: 'muted' };
                    return (
                      <tr key={o.id}>
                        <td className="adm-num">#{toFa(o.orderNumber)}</td>
                        <td>{o.customerName}</td>
                        <td dir="ltr" style={{ textAlign: 'right' }}>
                          {toFa(o.phone)}
                        </td>
                        <td>{o.city}</td>
                        <td className="adm-num">{formatPrice(o.total)}</td>
                        <td>
                          <span className={`badge badge--${st.tone}`}>{st.label}</span>
                        </td>
                        <td>
                          <span className={`badge badge--${pay.tone}`}>
                            <CreditCard size={11} /> {pay.label}
                          </span>
                        </td>
                        <td>{formatDateTime(o.createdAt)}</td>
                        <td>
                          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOpenId(o.id)}>
                            <Eye size={13} /> جزئیات
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {openId !== null && <OrderDetailModal orderId={openId} onClose={() => setOpenId(null)} onUpdated={handleUpdated} />}
    </>
  );
}
