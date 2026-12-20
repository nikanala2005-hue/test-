import { useCallback, useEffect, useState } from 'react';
import { Users, RefreshCw, AlertTriangle, Loader2, X, Power, PowerOff, Eye, UserRound } from 'lucide-react';
import { api } from '../../lib/api';
import { toFa, formatNumber, formatPrice, formatDate, formatDateTime, ORDER_STATUS, PAYMENT_STATUS } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

function CustomerModal({ customerId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api
      .get(`/admin/customers/${customerId}`)
      .then((d) => alive && setData(d))
      .catch((err) => alive && setError(err.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [customerId]);

  const c = data?.customer;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">
          <X size={16} />
        </button>
        <div className="adm-modal-title">{c ? `مشتری: ${`${c.first_name || ''} ${c.last_name || ''}`.trim()}` : 'جزئیات مشتری'}</div>
        <div className="adm-modal-sub">اطلاعات حساب و سفارش‌های ثبت‌شده</div>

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

        {c && !loading && (
          <>
            <div className="adm-detail-grid" style={{ marginTop: 18 }}>
              <div className="adm-detail-item">
                <span className="k">ایمیل</span>
                <span className="v" dir="ltr" style={{ textAlign: 'right' }}>
                  {c.email || '—'}
                </span>
              </div>
              <div className="adm-detail-item">
                <span className="k">شماره تماس</span>
                <span className="v">{toFa(c.phone)}</span>
              </div>
              <div className="adm-detail-item">
                <span className="k">نقش</span>
                <span className="v">{c.role === 'admin' ? 'مدیر' : 'مشتری'}</span>
              </div>
              <div className="adm-detail-item">
                <span className="k">وضعیت حساب</span>
                <span className="v">{c.is_active ? 'فعال' : 'غیرفعال'}</span>
              </div>
              <div className="adm-detail-item">
                <span className="k">تاریخ عضویت</span>
                <span className="v">{formatDate(c.created_at)}</span>
              </div>
              <div className="adm-detail-item">
                <span className="k">تعداد سفارش‌ها</span>
                <span className="v">{formatNumber(data.orders?.length || 0)}</span>
              </div>
            </div>

            <div className="hr" />
            <div className="panel-title" style={{ marginBottom: 10 }}>
              سفارش‌های مشتری
            </div>
            {data.orders?.length ? (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>شماره سفارش</th>
                      <th>مبلغ</th>
                      <th>وضعیت</th>
                      <th>پرداخت</th>
                      <th>تاریخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.orders.map((o) => {
                      const st = ORDER_STATUS[o.status] || { label: o.status, tone: 'muted' };
                      const pay = PAYMENT_STATUS[o.payment_status] || { label: o.payment_status, tone: 'muted' };
                      return (
                        <tr key={o.id}>
                          <td className="adm-num">#{toFa(o.order_number)}</td>
                          <td className="adm-num">{formatPrice(o.total)}</td>
                          <td>
                            <span className={`badge badge--${st.tone}`}>{st.label}</span>
                          </td>
                          <td>
                            <span className={`badge badge--${pay.tone}`}>{pay.label}</span>
                          </td>
                          <td>{formatDateTime(o.created_at)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty">
                <UserRound size={28} />
                <h3>سفارشی ثبت نشده است</h3>
                این مشتری هنوز سفارشی ثبت نکرده است.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminCustomers() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);
  const [toggling, setToggling] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/admin/customers');
      setItems(data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleActive = async (c) => {
    setToggling(c.id);
    try {
      await api.patch(`/admin/customers/${c.id}`, { isActive: !c.is_active });
      toast.success(c.is_active ? 'حساب مشتری غیرفعال شد.' : 'حساب مشتری فعال شد.');
      setItems((prev) => prev.map((x) => (x.id === c.id ? { ...x, is_active: !c.is_active } : x)));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setToggling(null);
    }
  };

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>
            <Users size={20} /> مدیریت مشتریان
          </h1>
          <p>{formatNumber(items.length)} کاربر ثبت‌نام‌شده</p>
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
              <Users size={30} />
              <h3>مشتری‌ای ثبت نشده است</h3>
              کاربران پس از ثبت‌نام در فروشگاه در این بخش نمایش داده می‌شوند.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>مشتری</th>
                    <th>ایمیل</th>
                    <th>تلفن</th>
                    <th>سفارش‌ها</th>
                    <th>مجموع خرید</th>
                    <th>تاریخ عضویت</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <span className="cell-product">
                          <span className="adm-thumb adm-thumb--round">{`${c.first_name || '?'}`.charAt(0)}</span>
                          <span>
                            <strong style={{ fontSize: 12.5 }}>{`${c.first_name || ''} ${c.last_name || ''}`.trim() || 'بی‌نام'}</strong>
                            {c.role === 'admin' && (
                              <small className="muted" style={{ display: 'block' }}>
                                مدیر
                              </small>
                            )}
                          </span>
                        </span>
                      </td>
                      <td dir="ltr" style={{ textAlign: 'right' }}>
                        {c.email}
                      </td>
                      <td dir="ltr" style={{ textAlign: 'right' }}>
                        {toFa(c.phone)}
                      </td>
                      <td className="adm-num">{formatNumber(c.orders_count)}</td>
                      <td className="adm-num">{formatPrice(c.spent)}</td>
                      <td>{formatDate(c.created_at)}</td>
                      <td>
                        <span className={`badge ${c.is_active ? 'badge--success' : 'badge--muted'}`}>{c.is_active ? 'فعال' : 'غیرفعال'}</span>
                      </td>
                      <td>
                        <span className="adm-actions">
                          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOpenId(c.id)}>
                            <Eye size={13} /> سفارش‌ها
                          </button>
                          <button
                            type="button"
                            className="btn btn--sm btn--ghost"
                            onClick={() => toggleActive(c)}
                            disabled={toggling === c.id}
                            title={c.is_active ? 'غیرفعال کردن حساب' : 'فعال کردن حساب'}
                          >
                            {toggling === c.id ? (
                              <Loader2 size={13} className="spin" />
                            ) : c.is_active ? (
                              <PowerOff size={13} />
                            ) : (
                              <Power size={13} />
                            )}
                            {c.is_active ? 'غیرفعال' : 'فعال'}
                          </button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {openId !== null && <CustomerModal customerId={openId} onClose={() => setOpenId(null)} />}
    </>
  );
}
