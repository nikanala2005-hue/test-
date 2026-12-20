import { useCallback, useEffect, useState } from 'react';
import { Tags, Plus, Pencil, Trash2, X, RefreshCw, AlertTriangle, Loader2, Save } from 'lucide-react';
import { api } from '../../lib/api';
import { formatNumber } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const EMPTY_FORM = { name: '', logoText: '', description: '', country: '', isActive: true };

function BrandModal({ brand, onClose, onSaved }) {
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setForm(
      brand
        ? {
            name: brand.name || '',
            logoText: brand.logo_text || '',
            description: brand.description || '',
            country: brand.country || '',
            isActive: !!brand.is_active,
          }
        : EMPTY_FORM
    );
  }, [brand]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('نام برند الزامی است.');
      return;
    }
    const body = {
      name: form.name.trim(),
      logoText: form.logoText.trim() || form.name.trim(),
      description: form.description.trim() || null,
      country: form.country.trim() || null,
      isActive: form.isActive,
    };
    setSaving(true);
    setError('');
    try {
      if (brand) {
        await api.patch(`/admin/brands/${brand.id}`, body);
        toast.success('برند ویرایش شد.');
      } else {
        await api.post('/admin/brands', body);
        toast.success('برند جدید ثبت شد.');
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal" style={{ maxWidth: 560 }}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">
          <X size={16} />
        </button>
        <div className="adm-modal-title">{brand ? `ویرایش برند: ${brand.name}` : 'افزودن برند جدید'}</div>
        {error && (
          <div className="alert alert--error" style={{ marginTop: 14 }}>
            <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
          <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="field">
              <label>
                نام برند <span className="req">*</span>
              </label>
              <input className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="field">
              <label>متن لوگو</label>
              <input className="input" dir="ltr" value={form.logoText} onChange={(e) => setForm((f) => ({ ...f, logoText: e.target.value }))} placeholder="مثلاً BOSCH" />
            </div>
            <div className="field">
              <label>کشور</label>
              <input className="input" value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} placeholder="مثلاً آلمان" />
            </div>
            <div className="field">
              <label>توضیح</label>
              <textarea className="textarea" rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="field">
              <span className="adm-switch-row">
                <input type="checkbox" id="adm-brand-active" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
                <label htmlFor="adm-brand-active">برند فعال باشد</label>
              </span>
            </div>
          </div>
          <div className="adm-form-foot">
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? <Loader2 size={15} className="spin" /> : <Save size={15} />} ذخیره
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

export default function AdminBrands() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [modalKey, setModalKey] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/admin/brands');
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

  const openAdd = () => {
    setEditing(false);
    setModalKey((k) => k + 1);
  };
  const openEdit = (b) => {
    setEditing(b);
    setModalKey((k) => k + 1);
  };

  const handleDelete = async (b) => {
    if (!window.confirm(`از حذف برند «${b.name}» مطمئن هستید؟ محصولات این برند بدون برند می‌شوند.`)) return;
    try {
      await api.del(`/admin/brands/${b.id}`);
      toast.success('برند حذف شد.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>
            <Tags size={20} /> برندها
          </h1>
          <p>{formatNumber(items.length)} برند ثبت شده</p>
        </div>
        <div className="adm-top-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> به‌روزرسانی
          </button>
          <button type="button" className="btn btn--primary" onClick={openAdd}>
            <Plus size={15} /> افزودن برند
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
          {Array.from({ length: 5 }).map((_, i) => (
            <div className="skeleton adm-sk-line" key={i} style={{ width: `${90 - i * 6}%` }} />
          ))}
        </div>
      ) : (
        <div className="panel">
          {items.length === 0 ? (
            <div className="empty">
              <Tags size={30} />
              <h3>برندی ثبت نشده است</h3>
              اولین برند را برای محصولات فروشگاه اضافه کنید.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>برند</th>
                    <th>نامک</th>
                    <th>کشور</th>
                    <th>محصولات</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <span className="cell-product">
                          <span className="adm-thumb" style={{ fontWeight: 800, fontSize: 10, color: 'var(--muted)', letterSpacing: 0.5 }}>
                            {b.logo_text || b.name}
                          </span>
                          <span>
                            <strong style={{ fontSize: 12.5 }}>{b.name}</strong>
                            {b.description && (
                              <small className="muted" style={{ display: 'block', maxWidth: 260 }}>
                                {b.description}
                              </small>
                            )}
                          </span>
                        </span>
                      </td>
                      <td dir="ltr" style={{ textAlign: 'right' }}>
                        {b.slug}
                      </td>
                      <td>{b.country || '—'}</td>
                      <td className="adm-num">{formatNumber(b.product_count)}</td>
                      <td>
                        <span className={`badge ${b.is_active ? 'badge--success' : 'badge--muted'}`}>{b.is_active ? 'فعال' : 'غیرفعال'}</span>
                      </td>
                      <td>
                        <span className="adm-actions">
                          <button type="button" className="adm-icon-btn" onClick={() => openEdit(b)} aria-label={`ویرایش ${b.name}`}>
                            <Pencil size={14} />
                          </button>
                          <button type="button" className="adm-icon-btn is-danger" onClick={() => handleDelete(b)} aria-label={`حذف ${b.name}`}>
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

      {editing !== null && (
        <BrandModal
          key={modalKey}
          brand={editing || null}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </>
  );
}
