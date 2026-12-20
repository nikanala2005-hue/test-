import { useCallback, useEffect, useState } from 'react';
import { Layers, Plus, Pencil, Trash2, X, RefreshCw, AlertTriangle, Loader2, Save, ImageOff } from 'lucide-react';
import { api } from '../../lib/api';
import { formatNumber, toFa } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const EMPTY_FORM = { name: '', description: '', image: '', sortOrder: '', isActive: true };

function CategoryModal({ category, onClose, onSaved }) {
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setForm(
      category
        ? {
            name: category.name || '',
            description: category.description || '',
            image: category.image || '',
            sortOrder: category.sort_order ?? '',
            isActive: !!category.is_active,
          }
        : EMPTY_FORM
    );
  }, [category]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('نام دسته‌بندی الزامی است.');
      return;
    }
    const body = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      image: form.image.trim() || null,
      sortOrder: form.sortOrder === '' ? 99 : Number(form.sortOrder) || 0,
      isActive: form.isActive,
    };
    setSaving(true);
    setError('');
    try {
      if (category) {
        await api.patch(`/admin/categories/${category.id}`, body);
        toast.success('دسته‌بندی ویرایش شد.');
      } else {
        await api.post('/admin/categories', body);
        toast.success('دسته‌بندی جدید ثبت شد.');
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
        <div className="adm-modal-title">{category ? `ویرایش دسته‌بندی: ${category.name}` : 'افزودن دسته‌بندی جدید'}</div>
        {error && (
          <div className="alert alert--error" style={{ marginTop: 14 }}>
            <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
          <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="field">
              <label>
                نام دسته‌بندی <span className="req">*</span>
              </label>
              <input className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="field">
              <label>توضیح</label>
              <textarea className="textarea" rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="field">
              <label>آدرس تصویر</label>
              <input className="input" dir="ltr" value={form.image} onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))} placeholder="/images/category.jpg" />
            </div>
            <div className="field">
              <label>ترتیب نمایش</label>
              <input className="input" type="number" value={form.sortOrder} onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))} />
            </div>
            <div className="field">
              <span className="adm-switch-row">
                <input type="checkbox" id="adm-cat-active" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
                <label htmlFor="adm-cat-active">دسته‌بندی فعال باشد</label>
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

export default function AdminCategories() {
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
      const data = await api.get('/admin/categories');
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
  const openEdit = (c) => {
    setEditing(c);
    setModalKey((k) => k + 1);
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`از حذف دسته‌بندی «${c.name}» مطمئن هستید؟ محصولات این دسته بدون دسته‌بندی می‌شوند.`)) return;
    try {
      await api.del(`/admin/categories/${c.id}`);
      toast.success('دسته‌بندی حذف شد.');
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
            <Layers size={20} /> دسته‌بندی‌ها
          </h1>
          <p>{formatNumber(items.length)} دسته‌بندی تعریف شده</p>
        </div>
        <div className="adm-top-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> به‌روزرسانی
          </button>
          <button type="button" className="btn btn--primary" onClick={openAdd}>
            <Plus size={15} /> افزودن دسته‌بندی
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
              <Layers size={30} />
              <h3>دسته‌بندی‌ای وجود ندارد</h3>
              برای سازمان‌دهی محصولات، اولین دسته‌بندی را بسازید.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>دسته‌بندی</th>
                    <th>نامک</th>
                    <th>محصولات</th>
                    <th>ترتیب</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <span className="cell-product">
                          {c.image ? (
                            <img src={c.image} alt={c.name} />
                          ) : (
                            <span className="adm-thumb adm-thumb--round">
                              <ImageOff size={14} />
                            </span>
                          )}
                          <span>
                            <strong style={{ fontSize: 12.5 }}>{c.name}</strong>
                            {c.description && (
                              <small className="muted" style={{ display: 'block', maxWidth: 260 }}>
                                {c.description}
                              </small>
                            )}
                          </span>
                        </span>
                      </td>
                      <td dir="ltr" style={{ textAlign: 'right' }}>
                        {c.slug}
                      </td>
                      <td className="adm-num">{formatNumber(c.product_count)}</td>
                      <td className="adm-num">{toFa(c.sort_order)}</td>
                      <td>
                        <span className={`badge ${c.is_active ? 'badge--success' : 'badge--muted'}`}>{c.is_active ? 'فعال' : 'غیرفعال'}</span>
                      </td>
                      <td>
                        <span className="adm-actions">
                          <button type="button" className="adm-icon-btn" onClick={() => openEdit(c)} aria-label={`ویرایش ${c.name}`}>
                            <Pencil size={14} />
                          </button>
                          <button type="button" className="adm-icon-btn is-danger" onClick={() => handleDelete(c)} aria-label={`حذف ${c.name}`}>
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
        <CategoryModal
          key={modalKey}
          category={editing || null}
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
