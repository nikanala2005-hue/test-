import { useCallback, useEffect, useState } from 'react';
import { Image as ImageIcon, Plus, Pencil, Trash2, X, RefreshCw, AlertTriangle, Loader2, Save, Power, ImageOff, ExternalLink } from 'lucide-react';
import { api } from '../../lib/api';
import { toFa } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const POSITIONS = [
  { value: 'promo', label: 'بنر تبلیغاتی (صفحه اصلی)' },
  { value: 'hero', label: 'اسلایدر صفحه اصلی' },
  { value: 'sidebar', label: 'کنار صفحه' },
];

const POSITION_LABELS = Object.fromEntries(POSITIONS.map((p) => [p.value, p.label]));
const EMPTY_FORM = { title: '', subtitle: '', text: '', image: '', ctaLabel: '', ctaLink: '', position: 'promo', sortOrder: '', isActive: true };

function BannerModal({ banner, onClose, onSaved }) {
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setForm(
      banner
        ? {
            title: banner.title || '',
            subtitle: banner.subtitle || '',
            text: banner.text || '',
            image: banner.image || '',
            ctaLabel: banner.cta_label || '',
            ctaLink: banner.cta_link || '',
            position: banner.position || 'promo',
            sortOrder: banner.sort_order ?? '',
            isActive: !!banner.is_active,
          }
        : EMPTY_FORM
    );
  }, [banner]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('عنوان بنر الزامی است.');
      return;
    }
    const body = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim() || null,
      text: form.text.trim() || null,
      image: form.image.trim() || null,
      ctaLabel: form.ctaLabel.trim() || null,
      ctaLink: form.ctaLink.trim() || null,
      position: form.position,
      isActive: form.isActive,
      sortOrder: form.sortOrder === '' ? 99 : Number(form.sortOrder) || 0,
    };
    setSaving(true);
    setError('');
    try {
      if (banner) {
        await api.patch(`/admin/banners/${banner.id}`, body);
        toast.success('بنر ویرایش شد.');
      } else {
        await api.post('/admin/banners', body);
        toast.success('بنر جدید ثبت شد.');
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
      <div className="modal" style={{ maxWidth: 620 }}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">
          <X size={16} />
        </button>
        <div className="adm-modal-title">{banner ? `ویرایش بنر: ${banner.title}` : 'افزودن بنر جدید'}</div>
        {error && (
          <div className="alert alert--error" style={{ marginTop: 14 }}>
            <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
          <div className="form-grid">
            <div className="field full">
              <label>
                عنوان <span className="req">*</span>
              </label>
              <input className="input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
            </div>
            <div className="field">
              <label>زیرعنوان</label>
              <input className="input" value={form.subtitle} onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))} />
            </div>
            <div className="field">
              <label>محل نمایش</label>
              <select className="select" value={form.position} onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}>
                {POSITIONS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field full">
              <label>متن توضیحی</label>
              <textarea className="textarea" rows={2} value={form.text} onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))} />
            </div>
            <div className="field full">
              <label>آدرس تصویر</label>
              <div className="adm-upload-row">
                {form.image && <img src={form.image} alt="پیش‌نمایش" className="adm-thumb adm-thumb--lg" />}
                <input className="input" dir="ltr" value={form.image} onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))} placeholder="/images/banner.jpg" />
              </div>
            </div>
            <div className="field">
              <label>متن دکمه (CTA)</label>
              <input className="input" value={form.ctaLabel} onChange={(e) => setForm((f) => ({ ...f, ctaLabel: e.target.value }))} placeholder="مثلاً همین حالا بخرید" />
            </div>
            <div className="field">
              <label>لینک دکمه</label>
              <input className="input" dir="ltr" value={form.ctaLink} onChange={(e) => setForm((f) => ({ ...f, ctaLink: e.target.value }))} placeholder="/shop" />
            </div>
            <div className="field">
              <label>ترتیب نمایش</label>
              <input className="input" type="number" value={form.sortOrder} onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))} />
            </div>
            <div className="field">
              <span className="adm-switch-row" style={{ height: '100%', alignItems: 'flex-end', paddingBottom: 10 }}>
                <input type="checkbox" id="adm-banner-active" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
                <label htmlFor="adm-banner-active">بنر فعال باشد</label>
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

export default function AdminBanners() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [modalKey, setModalKey] = useState(0);
  const [toggling, setToggling] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/admin/banners');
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

  const toggleActive = async (b) => {
    setToggling(b.id);
    try {
      await api.patch(`/admin/banners/${b.id}`, { isActive: !b.is_active });
      toast.success(b.is_active ? 'بنر غیرفعال شد.' : 'بنر فعال شد.');
      setItems((prev) => prev.map((x) => (x.id === b.id ? { ...x, is_active: !b.is_active } : x)));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async (b) => {
    if (!window.confirm(`از حذف بنر «${b.title}» مطمئن هستید؟`)) return;
    try {
      await api.del(`/admin/banners/${b.id}`);
      toast.success('بنر حذف شد.');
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
            <ImageIcon size={20} /> مدیریت بنرها
          </h1>
          <p>{toFa(items.length)} بنر تعریف شده</p>
        </div>
        <div className="adm-top-actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> به‌روزرسانی
          </button>
          <button type="button" className="btn btn--primary" onClick={openAdd}>
            <Plus size={15} /> افزودن بنر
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
          {Array.from({ length: 3 }).map((_, i) => (
            <div className="skeleton adm-sk-line" key={i} style={{ height: 90, width: '100%' }} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="panel">
          <div className="empty">
            <ImageIcon size={30} />
            <h3>بنری وجود ندارد</h3>
            برای جذب مشتریان، اولین بنر تبلیغاتی را بسازید.
          </div>
        </div>
      ) : (
        <div className="adm-banner-grid">
          {items.map((b) => (
            <div key={b.id} className="adm-banner-card">
              <div
                className={`adm-banner-media${b.image ? '' : ' is-empty'}`}
                style={b.image ? { backgroundImage: `url(${b.image})` } : undefined}
              >
                {!b.image && <ImageOff size={26} />}
                <span className="badge badge--muted" style={{ alignSelf: 'flex-start', marginBottom: 'auto' }}>
                  {POSITION_LABELS[b.position] || b.position}
                </span>
                <span className="badge badge--warn">ترتیب: {toFa(b.sort_order)}</span>
              </div>
              <div className="adm-banner-body">
                <span className="adm-banner-title">{b.title}</span>
                {b.subtitle && <span className="adm-banner-sub">{b.subtitle}</span>}
                {b.text && <span className="adm-banner-text">{b.text}</span>}
                {b.cta_label && (
                  <span className="muted" style={{ fontSize: 11 }}>
                    دکمه: «{b.cta_label}» {b.cta_link ? <ExternalLink size={11} style={{ verticalAlign: '-2px' }} /> : null}{' '}
                    {b.cta_link ? <span dir="ltr">{b.cta_link}</span> : null}
                  </span>
                )}
                <div className="adm-banner-foot">
                  <span className={`badge ${b.is_active ? 'badge--success' : 'badge--muted'}`}>{b.is_active ? 'فعال' : 'غیرفعال'}</span>
                  <span className="adm-actions" style={{ marginInlineStart: 'auto' }}>
                    <button
                      type="button"
                      className="adm-icon-btn"
                      onClick={() => toggleActive(b)}
                      disabled={toggling === b.id}
                      title={b.is_active ? 'غیرفعال کردن' : 'فعال کردن'}
                    >
                      {toggling === b.id ? <Loader2 size={14} className="spin" /> : <Power size={14} />}
                    </button>
                    <button type="button" className="adm-icon-btn" onClick={() => openEdit(b)} aria-label={`ویرایش ${b.title}`}>
                      <Pencil size={14} />
                    </button>
                    <button type="button" className="adm-icon-btn is-danger" onClick={() => handleDelete(b)} aria-label={`حذف ${b.title}`}>
                      <Trash2 size={14} />
                    </button>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing !== null && (
        <BannerModal
          key={modalKey}
          banner={editing || null}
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
