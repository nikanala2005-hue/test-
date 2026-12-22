import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { toEnglishDigits } from '../../lib/format.js';
import { useDocumentTitle } from '../../hooks/useReveal.js';

const emptyProduct = {
  name: '',
  slug: '',
  brandId: '',
  categoryId: '',
  description: '',
  material: '',
  price: '',
  comparePrice: '',
  isNew: false,
  isBestseller: false,
  isFeatured: false,
  isActive: true,
  images: [''],
  colors: [{ name: '', hex: '#111111' }],
  sizes: [{ size: '', stock: 0 }],
};

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  useDocumentTitle(isEdit ? 'ویرایش محصول' : 'محصول جدید');
  const navigate = useNavigate();
  const { push } = useToast();
  const [form, setForm] = useState(emptyProduct);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/brands'), api('/categories')])
      .then(([brandList, categoryList]) => {
        setBrands(brandList);
        setCategories(categoryList);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    api(`/admin/products/${id}`)
      .then((product) =>
        setForm({
          name: product.name,
          slug: product.slug,
          brandId: String(brands.find((b) => b.name === product.brand?.name)?.id || ''),
          categoryId: String(categories.find((c) => c.slug === product.category?.slug)?.id || ''),
          description: product.description || '',
          material: product.material || '',
          price: String(product.price),
          comparePrice: product.comparePrice ? String(product.comparePrice) : '',
          isNew: product.isNew,
          isBestseller: product.isBestseller,
          isFeatured: product.isFeatured,
          isActive: product.isActive,
          images: product.images.length ? product.images : [''],
          colors: product.colors.length ? product.colors : [{ name: '', hex: '#111111' }],
          sizes: product.sizes.length ? product.sizes : [{ size: '', stock: 0 }],
        })
      )
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, brands.length, categories.length]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const updateList = (key, index, patch) =>
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    }));

  const addToList = (key, value) => setForm((prev) => ({ ...prev, [key]: [...prev[key], value] }));

  const removeFromList = (key, index) =>
    setForm((prev) => ({ ...prev, [key]: prev[key].filter((_, itemIndex) => itemIndex !== index) }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('نام محصول را وارد کنید.');
    if (!Number(toEnglishDigits(form.price))) return setError('قیمت محصول را وارد کنید.');

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || `product-${Date.now()}`,
      brandId: form.brandId || null,
      categoryId: form.categoryId || null,
      description: form.description,
      material: form.material,
      price: Number(toEnglishDigits(form.price)),
      comparePrice: form.comparePrice ? Number(toEnglishDigits(form.comparePrice)) : null,
      isNew: form.isNew,
      isBestseller: form.isBestseller,
      isFeatured: form.isFeatured,
      isActive: form.isActive,
      images: form.images.map((image) => image.trim()).filter(Boolean),
      colors: form.colors.filter((color) => color.name.trim()),
      sizes: form.sizes
        .filter((size) => String(size.size).trim())
        .map((size) => ({ size: String(size.size).trim(), stock: Number(toEnglishDigits(size.stock)) || 0 })),
    };

    setSaving(true);
    try {
      if (isEdit) await api(`/admin/products/${id}`, { method: 'PUT', body: payload });
      else await api('/admin/products', { method: 'POST', body: payload });
      push({ title: isEdit ? 'محصول به‌روزرسانی شد' : 'محصول ایجاد شد', description: payload.name });
      navigate('/admin/products');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[17px] font-extrabold text-ink">{isEdit ? 'ویرایش محصول' : 'محصول جدید'}</h1>
          <p className="text-[11px] text-muted">اطلاعات محصول، تصاویر، رنگ‌ها و موجودی سایزها را کامل کنید.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/products" className="btn-outline">
            انصراف
          </Link>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'در حال ذخیره…' : 'ذخیره محصول'}
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-[12px] text-red-600">{error}</div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <section className="rounded-xl border border-line bg-white p-4">
            <h2 className="mb-3 text-[13px] font-bold text-ink">اطلاعات اصلی</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="name">
                  نام محصول
                </label>
                <input
                  id="name"
                  className="field"
                  value={form.name}
                  onChange={(event) => set('name', event.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="slug">
                  نامک (انگلیسی)
                </label>
                <input
                  id="slug"
                  className="field"
                  dir="ltr"
                  value={form.slug}
                  onChange={(event) => set('slug', event.target.value)}
                  placeholder="nike-air-force-1"
                />
              </div>
              <div>
                <label className="label" htmlFor="material">
                  جنس
                </label>
                <input
                  id="material"
                  className="field"
                  value={form.material}
                  onChange={(event) => set('material', event.target.value)}
                  placeholder="چرم طبیعی"
                />
              </div>
              <div>
                <label className="label" htmlFor="brand">
                  برند
                </label>
                <select
                  id="brand"
                  className="field"
                  value={form.brandId}
                  onChange={(event) => set('brandId', event.target.value)}
                >
                  <option value="">انتخاب برند</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="category">
                  دسته‌بندی
                </label>
                <select
                  id="category"
                  className="field"
                  value={form.categoryId}
                  onChange={(event) => set('categoryId', event.target.value)}
                >
                  <option value="">انتخاب دسته‌بندی</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="price">
                  قیمت (تومان)
                </label>
                <input
                  id="price"
                  className="field"
                  dir="ltr"
                  inputMode="numeric"
                  value={form.price}
                  onChange={(event) => set('price', event.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="comparePrice">
                  قیمت قبل از تخفیف (اختیاری)
                </label>
                <input
                  id="comparePrice"
                  className="field"
                  dir="ltr"
                  inputMode="numeric"
                  value={form.comparePrice}
                  onChange={(event) => set('comparePrice', event.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="description">
                  توضیحات
                </label>
                <textarea
                  id="description"
                  rows={4}
                  className="field"
                  value={form.description}
                  onChange={(event) => set('description', event.target.value)}
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-4 border-t border-line pt-3 text-[12px]">
              {[
                ['isNew', 'جدید'],
                ['isBestseller', 'پرفروش'],
                ['isFeatured', 'ویژه صفحه اصلی'],
                ['isActive', 'فعال در فروشگاه'],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form[key]}
                    onChange={(event) => set(key, event.target.checked)}
                    className="h-3.5 w-3.5 accent-[#A5C900]"
                  />
                  {label}
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-line bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[13px] font-bold text-ink">تصاویر محصول</h2>
              <button type="button" onClick={() => addToList('images', '')} className="btn-ghost text-[11px]">
                <Plus className="h-3.5 w-3.5" />
                افزودن تصویر
              </button>
            </div>
            <div className="space-y-2">
              {form.images.map((image, index) => (
                <div key={`image-${index}`} className="flex items-center gap-2">
                  <img
                    src={image || '/favicon.svg'}
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-[4px] bg-cloud object-cover"
                  />
                  <input
                    className="field"
                    dir="ltr"
                    placeholder="/images/sneaker-01.jpg"
                    value={image}
                    onChange={(event) => updateList('images', index, event.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeFromList('images', index)}
                    aria-label="حذف تصویر"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] text-muted hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-xl border border-line bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[13px] font-bold text-ink">رنگ‌ها</h2>
              <button
                type="button"
                onClick={() => addToList('colors', { name: '', hex: '#111111' })}
                className="btn-ghost text-[11px]"
              >
                <Plus className="h-3.5 w-3.5" />
                رنگ
              </button>
            </div>
            <div className="space-y-2">
              {form.colors.map((color, index) => (
                <div key={`color-${index}`} className="flex items-center gap-2">
                  <input
                    type="color"
                    value={color.hex}
                    onChange={(event) => updateList('colors', index, { hex: event.target.value })}
                    aria-label="انتخاب رنگ"
                    className="h-9 w-9 shrink-0 cursor-pointer rounded-[5px] border border-line bg-white"
                  />
                  <input
                    className="field"
                    placeholder="نام رنگ"
                    value={color.name}
                    onChange={(event) => updateList('colors', index, { name: event.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => removeFromList('colors', index)}
                    aria-label="حذف رنگ"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] text-muted hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-line bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[13px] font-bold text-ink">سایزها و موجودی</h2>
              <button
                type="button"
                onClick={() => addToList('sizes', { size: '', stock: 0 })}
                className="btn-ghost text-[11px]"
              >
                <Plus className="h-3.5 w-3.5" />
                سایز
              </button>
            </div>
            <div className="space-y-2">
              {form.sizes.map((size, index) => (
                <div key={`size-${index}`} className="flex items-center gap-2">
                  <input
                    className="field w-20 text-center"
                    placeholder="۴۲"
                    value={size.size}
                    onChange={(event) => updateList('sizes', index, { size: event.target.value })}
                  />
                  <input
                    className="field"
                    dir="ltr"
                    inputMode="numeric"
                    placeholder="موجودی"
                    value={size.stock}
                    onChange={(event) => updateList('sizes', index, { stock: event.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => removeFromList('sizes', index)}
                    aria-label="حذف سایز"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] text-muted hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </form>
  );
}
