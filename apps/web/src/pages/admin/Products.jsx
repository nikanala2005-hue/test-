import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Package,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  Loader2,
  RefreshCw,
  ImageOff,
  AlertTriangle,
  Star,
} from 'lucide-react';
import { api, qs } from '../../lib/api';
import { formatNumber } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const EMPTY_FORM = {
  name: '',
  sku: '',
  slug: '',
  brandId: '',
  categoryId: '',
  price: '',
  comparePrice: '',
  stock: '',
  image: '',
  gallery: '',
  shortDesc: '',
  description: '',
  specs: [],
  badges: '',
  isFeatured: false,
  isActive: true,
};

const vehKey = (make, model) => `${make}|${model}`;

function resolveVehicleIds(vehicles, keys) {
  const ids = [];
  for (const v of vehicles || []) {
    for (const m of v.models || []) {
      const id = m.id ?? m.vehicleId ?? null;
      if (id != null && keys.has(vehKey(v.make, m.model))) ids.push(Number(id));
    }
  }
  return ids;
}

function ProductModal({ product, categories, brands, vehicles, onClose, onSaved }) {
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [selectedVehicles, setSelectedVehicles] = useState(() => new Set());
  const vehiclesDirty = useRef(false);

  useEffect(() => {
    setError('');
    vehiclesDirty.current = false;
    setSelectedVehicles(new Set());
    if (product) {
      setForm({
        name: product.name || '',
        sku: product.sku || '',
        slug: product.slug || '',
        brandId: product.brand?.id ? String(product.brand.id) : '',
        categoryId: product.category?.id ? String(product.category.id) : '',
        price: product.price ?? '',
        comparePrice: product.comparePrice ?? '',
        stock: product.stock ?? '',
        image: product.image || '',
        gallery: (product.gallery || []).join('\n'),
        shortDesc: product.shortDesc || '',
        description: product.description || '',
        specs: (product.specs || []).map((s) => ({ label: s.label || '', value: s.value || '' })),
        badges: (product.badges || []).join('، '),
        isFeatured: !!product.isFeatured,
        isActive: product.isActive !== false,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [product]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setBool = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.checked }));

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      setError('حجم تصویر باید کمتر از ۶ مگابایت باشد.');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setError('خواندن فایل ناموفق بود.');
    reader.onload = async () => {
      setUploading(true);
      setError('');
      try {
        const data = await api.post('/admin/uploads', { dataUrl: reader.result });
        setForm((f) => ({ ...f, image: data.url }));
        toast.success('تصویر با موفقیت بارگذاری شد.');
      } catch (err) {
        setError(err.message);
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleVehicle = (key) => {
    vehiclesDirty.current = true;
    setSelectedVehicles((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim()) {
      setError('نام و کد محصول (SKU) الزامی است.');
      return;
    }
    const gallery = form.gallery.split('\n').map((s) => s.trim()).filter(Boolean);
    const body = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      slug: form.slug.trim() || undefined,
      brandId: form.brandId || null,
      categoryId: form.categoryId || null,
      price: Number(form.price) || 0,
      comparePrice: form.comparePrice === '' ? null : Number(form.comparePrice) || null,
      stock: Number(form.stock) || 0,
      image: form.image.trim() || null,
      gallery,
      shortDesc: form.shortDesc.trim() || null,
      description: form.description.trim() || null,
      specs: form.specs.filter((s) => s.label.trim() || s.value.trim()).map((s) => ({ label: s.label.trim(), value: s.value.trim() })),
      badges: form.badges.split(/[،,]/).map((s) => s.trim()).filter(Boolean),
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    };
    if (vehiclesDirty.current) body.vehicleIds = resolveVehicleIds(vehicles, selectedVehicles);

    setSaving(true);
    setError('');
    try {
      if (product) {
        await api.patch(`/admin/products/${product.id}`, body);
        toast.success('محصول با موفقیت ویرایش شد.');
      } else {
        await api.post('/admin/products', body);
        toast.success('محصول جدید با موفقیت ثبت شد.');
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const setSpec = (i, key, value) =>
    setForm((f) => ({ ...f, specs: f.specs.map((s, idx) => (idx === i ? { ...s, [key]: value } : s)) }));
  const addSpec = () => setForm((f) => ({ ...f, specs: [...f.specs, { label: '', value: '' }] }));
  const removeSpec = (i) => setForm((f) => ({ ...f, specs: f.specs.filter((_, idx) => idx !== i) }));

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal adm-modal">
        <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">
          <X size={16} />
        </button>
        <div className="adm-modal-title">{product ? `ویرایش محصول: ${product.name}` : 'افزودن محصول جدید'}</div>
        <div className="adm-modal-sub">اطلاعات کامل قطعه را وارد کنید. موارد ستاره‌دار الزامی است.</div>

        {error && (
          <div className="alert alert--error" style={{ margin: '14px 0 0' }}>
            <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ marginTop: 18 }}>
          <div className="form-grid">
            <div className="field">
              <label>
                نام محصول <span className="req">*</span>
              </label>
              <input className="input" value={form.name} onChange={set('name')} placeholder="مثلاً لنت ترمز جلو" required />
            </div>
            <div className="field">
              <label>
                کد محصول (SKU) <span className="req">*</span>
              </label>
              <input className="input" value={form.sku} onChange={set('sku')} placeholder="مثلاً AD-BRK-001" dir="ltr" required />
            </div>
            <div className="field">
              <label>نامک (اسلاگ)</label>
              <input className="input" value={form.slug} onChange={set('slug')} placeholder="خودکار ساخته می‌شود" dir="ltr" />
            </div>
            <div className="field">
              <label>برند</label>
              <select className="select" value={form.brandId} onChange={set('brandId')}>
                <option value="">— انتخاب برند —</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>دسته‌بندی</label>
              <select className="select" value={form.categoryId} onChange={set('categoryId')}>
                <option value="">— انتخاب دسته‌بندی —</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>موجودی انبار</label>
              <input className="input" type="number" min="0" value={form.stock} onChange={set('stock')} />
            </div>
            <div className="field">
              <label>
                قیمت (تومان) <span className="req">*</span>
              </label>
              <input className="input" type="number" min="0" value={form.price} onChange={set('price')} required />
            </div>
            <div className="field">
              <label>قیمت قبل از تخفیف</label>
              <input className="input" type="number" min="0" value={form.comparePrice} onChange={set('comparePrice')} />
            </div>

            <div className="field full">
              <label>تصویر اصلی</label>
              <div className="adm-upload-row">
                {form.image ? <img src={form.image} alt="پیش‌نمایش" className="adm-thumb adm-thumb--lg" /> : null}
                <input className="input" value={form.image} onChange={set('image')} placeholder="/images/example.jpg یا آدرس کامل" dir="ltr" />
                <span className="btn btn--ghost btn--sm adm-upload-btn">
                  {uploading ? <Loader2 size={14} className="spin" /> : <Upload size={14} />}
                  {uploading ? 'در حال بارگذاری…' : 'بارگذاری تصویر'}
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleUpload} />
                </span>
              </div>
            </div>

            <div className="field full">
              <label>گالری تصاویر (هر خط یک آدرس)</label>
              <textarea className="textarea" rows={2} value={form.gallery} onChange={set('gallery')} dir="ltr" placeholder="https://…" />
            </div>

            <div className="field full">
              <label>توضیح کوتاه</label>
              <input className="input" value={form.shortDesc} onChange={set('shortDesc')} />
            </div>
            <div className="field full">
              <label>توضیحات کامل</label>
              <textarea className="textarea" rows={4} value={form.description} onChange={set('description')} />
            </div>

            <div className="field full">
              <label>برچسب‌ها (با کاما جدا کنید)</label>
              <input className="input" value={form.badges} onChange={set('badges')} placeholder="اصل، پرفروش، ارسال سریع" />
            </div>

            <div className="field full">
              <label>مشخصات فنی</label>
              {form.specs.map((s, i) => (
                <div className="adm-spec-row" key={i}>
                  <input className="input" placeholder="عنوان (مثلاً جنس)" value={s.label} onChange={(e) => setSpec(i, 'label', e.target.value)} />
                  <input className="input adm-spec-value" placeholder="مقدار (مثلاً سرامیکی)" value={s.value} onChange={(e) => setSpec(i, 'value', e.target.value)} />
                  <button type="button" className="adm-icon-btn is-danger" onClick={() => removeSpec(i)} aria-label="حذف ردیف">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button type="button" className="btn btn--ghost btn--sm" onClick={addSpec}>
                <Plus size={14} /> افزودن ردیف مشخصات
              </button>
            </div>

            <div className="field full">
              <label>سازگاری با خودروها</label>
              <div className="adm-vehicle-box">
                {vehicles.length === 0 && <span className="muted">لیست خودروها در دسترس نیست.</span>}
                {vehicles.map((v) => (
                  <div key={v.make}>
                    <div className="adm-vehicle-group">{v.make}</div>
                    <div className="adm-vehicle-grid">
                      {(v.models || []).map((m) => {
                        const key = vehKey(v.make, m.model);
                        return (
                          <label key={key} className="adm-check">
                            <input type="checkbox" checked={selectedVehicles.has(key)} onChange={() => toggleVehicle(key)} />
                            {m.model}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <span className="field-error" style={{ color: 'var(--muted)' }}>
                انتخاب‌ها فقط در صورت ارائه شناسه خودرو توسط API ذخیره می‌شوند.
              </span>
            </div>

            <div className="field">
              <span className="adm-switch-row">
                <input type="checkbox" id="adm-featured" checked={form.isFeatured} onChange={setBool('isFeatured')} />
                <label htmlFor="adm-featured">محصول ویژه</label>
              </span>
            </div>
            <div className="field">
              <span className="adm-switch-row">
                <input type="checkbox" id="adm-active" checked={form.isActive} onChange={setBool('isActive')} />
                <label htmlFor="adm-active">فعال در فروشگاه</label>
              </span>
            </div>
          </div>

          <div className="adm-form-foot">
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? <Loader2 size={15} className="spin" /> : <Package size={15} />}
              {product ? 'ذخیره تغییرات' : 'ثبت محصول'}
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

export default function AdminProducts() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [editing, setEditing] = useState(null); // null = closed, false = add, object = edit
  const [modalKey, setModalKey] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get(`/admin/products${qs({ search, category })}`);
      setItems(data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    Promise.all([api.get('/admin/categories'), api.get('/admin/brands'), api.get('/vehicles')])
      .then(([c, b, v]) => {
        setCategories(c.items || []);
        setBrands(b.items || []);
        setVehicles(v.items || []);
      })
      .catch(() => {});
  }, []);

  const openAdd = () => {
    setEditing(false);
    setModalKey((k) => k + 1);
  };
  const openEdit = (p) => {
    setEditing(p);
    setModalKey((k) => k + 1);
  };
  const closeModal = () => setEditing(null);

  const handleDelete = async (p) => {
    if (!window.confirm(`از حذف محصول «${p.name}» مطمئن هستید؟ این عمل قابل بازگشت نیست.`)) return;
    try {
      await api.del(`/admin/products/${p.id}`);
      toast.success('محصول حذف شد.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const productCountText = useMemo(() => `${formatNumber(items.length)} محصول`, [items.length]);

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>
            <Package size={20} /> مدیریت محصولات
          </h1>
          <p>{productCountText} در فروشگاه ثبت شده است</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openAdd}>
          <Plus size={15} /> افزودن محصول
        </button>
      </div>

      <div className="adm-toolbar">
        <div className="adm-search">
          <Search size={15} />
          <input className="input" placeholder="جستجو بر اساس نام یا کد محصول…" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        </div>
        <select className="select" style={{ width: 220 }} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">همه دسته‌بندی‌ها</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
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
              <Package size={30} />
              <h3>محصولی یافت نشد</h3>
              {search || category ? 'عبارت جستجو یا فیلتر انتخابی را تغییر دهید.' : 'برای شروع، اولین محصول را اضافه کنید.'}
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>محصول</th>
                    <th>برند</th>
                    <th>دسته‌بندی</th>
                    <th>قیمت</th>
                    <th>موجودی</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span className="cell-product">
                          {p.image ? <img src={p.image} alt={p.name} /> : <span className="adm-thumb"><ImageOff size={15} /></span>}
                          <span>
                            <strong style={{ fontSize: 12.5 }}>{p.name}</strong>
                            <small className="muted" style={{ display: 'block', direction: 'ltr', textAlign: 'right' }}>
                              {p.sku}
                            </small>
                          </span>
                        </span>
                      </td>
                      <td>{p.brand?.name || '—'}</td>
                      <td>{p.category?.name || '—'}</td>
                      <td className="adm-num">
                        {formatNumber(p.price)} تومان
                        {p.comparePrice > p.price && (
                          <small className="muted" style={{ display: 'block', textDecoration: 'line-through' }}>
                            {formatNumber(p.comparePrice)}
                          </small>
                        )}
                      </td>
                      <td className="adm-num">{formatNumber(p.stock)}</td>
                      <td>
                        <span className={`badge ${p.isActive ? 'badge--success' : 'badge--muted'}`}>{p.isActive ? 'فعال' : 'غیرفعال'}</span>{' '}
                        {p.isFeatured && (
                          <span className="badge badge--warn">
                            <Star size={11} fill="currentColor" /> ویژه
                          </span>
                        )}
                        {p.stock === 0 && <span className="badge badge--danger">ناموجود</span>}
                      </td>
                      <td>
                        <span className="adm-actions">
                          <button type="button" className="adm-icon-btn" onClick={() => openEdit(p)} aria-label={`ویرایش ${p.name}`}>
                            <Pencil size={14} />
                          </button>
                          <button type="button" className="adm-icon-btn is-danger" onClick={() => handleDelete(p)} aria-label={`حذف ${p.name}`}>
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
        <ProductModal
          key={modalKey}
          product={editing || null}
          categories={categories}
          brands={brands}
          vehicles={vehicles}
          onClose={closeModal}
          onSaved={() => {
            closeModal();
            load();
          }}
        />
      )}
    </>
  );
}
