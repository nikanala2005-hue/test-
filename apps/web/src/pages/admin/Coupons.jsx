import { useCallback, useEffect, useState } from 'react';
import { Ticket, Plus, Trash2, X, RefreshCw, AlertTriangle, Loader2, Save, Power, Percent, Banknote } from 'lucide-react';
import { api } from '../../lib/api';
import { toFa, formatNumber, formatPrice, formatDate } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const TYPE_LABELS = { percent: 'درصدی', fixed: 'مبلغ ثابت' };
const EMPTY_FORM = { code: '', type: 'percent', value: '', minSubtotal: '', maxDiscount: '', usageLimit: '', expiresAt: '', isActive: true };

function CouponModal({ onClose, onSaved }) {
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code.trim()) {
      setError('کد تخفیف الزامی است.');
      return;
    }
    if (form.value === '') {
      setError('مقدار تخفیف الزامی است.');
      return;
    }
    const body = {
      code: form.code.trim(),
      type: form.type,
      value: Number(form.value) || 0,
      minSubtotal: form.minSubtotal === '' ? 0 : Number(form.minSubtotal) || 0,
      maxDiscount: form.maxDiscount === '' ? null : Number(form.maxDiscount) || null,
      usageLimit: form.usageLimit === '' ? null : Number(form.usageLimit) || null,
      expiresAt: form.expiresAt || null,
      isActive: form.isActive,
    };
    setSaving(true);
    setError('');
    try {
      await api.post('/admin/coupons', body);
      toast.success('کد تخفیف با موفقیت ثبت شد.');
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal" style={{ maxWidth: 580 }}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">
          <X size={16} />
        </button>
        <div className="adm-modal-title">افزودن کد تخفیف</div>
        <div className="adm-modal-sub">کد به صورت خودکار با حروف بزرگ ذخیره می‌شود.</div>
        {error && (
          <div className="alert alert--error" style={{ marginTop: 14 }}>
            <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
          <div className="form-grid">
            <div className="field">
              <label>
                کد تخفیف <span className="req">*</span>
              </label>
              <input className="input" dir="ltr" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} placeholder="WELCOME10" required />
            </div>
            <div className="field">
              <label>نوع تخفیف</label>
              <select className="select" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                <option value="percent">درصدی</option>
                <option value="fixed">مبلغ ثابت (تومان)</option>
              </select>
            </div>
            <div className="field">
              <label>
                مقدار {form.type === 'percent' ? '(درصد)' : '(تومان)'} <span className="req">*</span>
              </label>
              <input className="input" type="number" min="0" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} required />
            </div>
            <div className="field">
              <label>حداقل مبلغ سبد (تومان)</label>
              <input className="input" type="number" min="0" value={form.minSubtotal} onChange={(e) => setForm((f) => ({ ...f, minSubtotal: e.target.value }))} />
            </div>
            <div className="field">
              <label>سقف تخفیف (تومان)</label>
              <input className="input" type="number" min="0" value={form.maxDiscount} onChange={(e) => setForm((f) => ({ ...f, maxDiscount: e.target.value }))} />
            </div>
            <div className="field">
              <label>سقف تعداد استفاده</label>
              <input className="input" type="number" min="0" value={form.usageLimit} onChange={(e) => setForm((f) => ({ ...f, usageLimit: e.target.value }))} placeholder="بدون محدودیت" />
            </div>
            <div className="field">
              <label>تاریخ انقضا</label>
              <input className="input" type="date" dir="ltr" value={form.expiresAt} onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))} />
            </div>
            <div className="field">
              <span className="adm-switch-row" style={{ height: '100%', alignItems: 'flex-end', paddingBottom: 10 }}>
                <input type="checkbox" id="adm-coupon-active" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
                <label htmlFor="adm-coupon-active">کد فعال باشد</label>
              </span>
            </div>
          </div>
          <div className="adm-form-foot">
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? <Loader2 size={15} className="spin" /> : <Save size={15} />} ثبت کد تخفیف
            </button>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminCoupons() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [toggling, setToggling] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/admin/coupons');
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
      await api.patch(`/admin/coupons/${c.id}`, { isActive: !c.is_active });
      toast.success(c.is_active ? 'کد تخفیف غیرفعال شد.' : 'کد تخفیف فعال شد.');
      setItems((prev) => prev.map((x) => (x.id === c.id ? { ...x, is_active: !x.is_active } : x)));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`از حذف کد تخفیف «${c.code}» مطمئن هستید؟`)) return;
    try {
      await api.del(`/admin/coupons/${c.id}`);
      toast.success('کد تخفیف حذف شد.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const renderValue = (c) =>
    c.type === 'percent' ? (
      <span className="adm-num">
        <Percent size={12} style={{ verticalAlign: '-2px' }} /> {toFa(c.value)}
      </span>
    ) : (
      <span className="adm-num">
        <Banknote size={12} style={{ verticalAlign: '-2px' }} /> {formatPrice(c.value)}
      </span>
    );

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>
            <Ticket size={20} /> کدهای تخفیف
          </h1>
          <p>{formatNumber(items.length)} کد تخفیف ثبت شده</p>
        </div>
        <div className="adm-top-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> به‌روزرسانی
          </button>
          <button type="button" className="btn btn--primary" onClick={() => setOpen(true)}>
            <Plus size={15} /> افزودن کد تخفیف
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert--error adm-sk-block">
          <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
        </div>
      )}

      {loading ? (
        <div className="panel">
          {Array.from({ length: 4 }).map((_, i) => (
            <div className="skeleton adm-sk-line" key={i} style={{ width: `${90 - i * 6}%` }} />
          ))}
        </div>
      ) : (
        <div className="panel">
          {items.length === 0 ? (
            <div className="empty">
              <Ticket size={30} />
              <h3>کد تخفیفی ثبت نشده است</h3>
              با ایجاد اولین کد تخفیف، مشتریان را به خرید ترغیب کنید.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>کد</th>
                    <th>نوع</th>
                    <th>مقدار</th>
                    <th>حداقل سبد</th>
                    <th>استفاده</th>
                    <th>انقضا</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <span className="pill-tag" dir="ltr">
                          {c.code}
                        </span>
                      </td>
                      <td>{TYPE_LABELS[c.type] || c.type}</td>
                      <td>{renderValue(c)}</td>
                      <td className="adm-num">{c.min_subtotal ? formatPrice(c.min_subtotal) : '—'}</td>
                      <td className="adm-num">
                        {formatNumber(c.used_count)}
                        {c.usage_limit ? ` / ${formatNumber(c.usage_limit)}` : ' / ∞'}
                      </td>
                      <td>{c.expires_at ? formatDate(c.expires_at) : 'بدون انقضا'}</td>
                      <td>
                        <span className={`badge ${c.is_active ? 'badge--success' : 'badge--muted'}`}>{c.is_active ? 'فعال' : 'غیرفعال'}</span>
                      </td>
                      <td>
                        <span className="adm-actions">
                          <button
                            type="button"
                            className="adm-icon-btn"
                            onClick={() => toggleActive(c)}
                            disabled={toggling === c.id}
                            title={c.is_active ? 'غیرفعال کردن' : 'فعال کردن'}
                          >
                            {toggling === c.id ? <Loader2 size={14} className="spin" /> : <Power size={14} />}
                          </button>
                          <button type="button" className="adm-icon-btn is-danger" onClick={() => handleDelete(c)} aria-label={`حذف ${c.code}`}>
                            <Trash2 size={14} />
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

      {open && (
        <CouponModal
          onClose={() => setOpen(false)}
          onSaved={() => {
            setOpen(false);
            load();
          }}
        />
      )}
    </>
  );
}
