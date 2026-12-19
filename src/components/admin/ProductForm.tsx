'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ProductFormCategory = { id: string; name: string };

export type ProductFormValue = {
  id: string;
  name: string;
  nameEn: string | null;
  slug: string;
  categoryId: string;
  shortDescription: string | null;
  description: string;
  material: string | null;
  dimensions: string | null;
  care: string | null;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  featured: boolean;
  bestseller: boolean;
  isNew: boolean;
  isActive: boolean;
  images: { url: string; alt?: string | null }[];
  variants: { color: string; colorHex: string; size?: string | null }[];
};

type ColorRow = { name: string; hex: string };

function uniqueColors(variants: ProductFormValue['variants']): ColorRow[] {
  const seen = new Set<string>();
  const rows: ColorRow[] = [];
  for (const v of variants) {
    const key = `${v.color}|${v.colorHex}`;
    if (v.color && v.colorHex && !seen.has(key)) {
      seen.add(key);
      rows.push({ name: v.color, hex: v.colorHex });
    }
  }
  return rows;
}

export function ProductForm({
  categories,
  product,
}: {
  categories: ProductFormCategory[];
  product?: ProductFormValue;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const isEdit = Boolean(product);

  const [name, setName] = useState(product?.name ?? '');
  const [nameEn, setNameEn] = useState(product?.nameEn ?? '');
  const [slug, setSlug] = useState(product?.slug ?? '');
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? '');
  const [shortDescription, setShortDescription] = useState(product?.shortDescription ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [material, setMaterial] = useState(product?.material ?? '');
  const [dimensions, setDimensions] = useState(product?.dimensions ?? '');
  const [care, setCare] = useState(product?.care ?? '');
  const [sku, setSku] = useState(product?.sku ?? '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [compareAtPrice, setCompareAtPrice] = useState(
    product?.compareAtPrice != null ? String(product.compareAtPrice) : ''
  );
  const [stock, setStock] = useState(product ? String(product.stock) : '0');
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [bestseller, setBestseller] = useState(product?.bestseller ?? false);
  const [isNew, setIsNew] = useState(product?.isNew ?? false);
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [images, setImages] = useState<string[]>((product?.images ?? []).map((i) => i.url));
  const [newImage, setNewImage] = useState('');
  const [colors, setColors] = useState<ColorRow[]>(uniqueColors(product?.variants ?? []));
  const [sizes, setSizes] = useState(
    Array.from(new Set((product?.variants ?? []).map((v) => v.size).filter((s): s is string => Boolean(s)))).join(
      '، '
    )
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  function addImage() {
    const url = newImage.trim();
    if (!url) return;
    setImages((prev) => [...prev, url]);
    setNewImage('');
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleUpload(file: File) {
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || 'بارگذاری تصویر ناموفق بود.');
      }
      setImages((prev) => [...prev, data.url as string]);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'بارگذاری تصویر ناموفق بود.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  function updateColor(index: number, patch: Partial<ColorRow>) {
    setColors((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'نام محصول الزامی است.';
    if (!sku.trim()) next.sku = 'کد کالا الزامی است.';
    if (!categoryId) next.categoryId = 'انتخاب دسته‌بندی الزامی است.';
    if (!description.trim()) next.description = 'توضیحات محصول الزامی است.';
    const priceNum = Number(price.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[,،\s]/g, ''));
    if (!price || Number.isNaN(priceNum) || priceNum <= 0) next.price = 'قیمت باید عددی بزرگ‌تر از صفر باشد.';
    if (compareAtPrice.trim()) {
      const cmp = Number(compareAtPrice.replace(/[,،\s]/g, ''));
      if (Number.isNaN(cmp) || cmp <= 0) next.compareAtPrice = 'قیمت قبل از تخفیف باید عددی معتبر باشد.';
      else if (price && !Number.isNaN(priceNum) && cmp <= priceNum)
        next.compareAtPrice = 'باید از قیمت اصلی بیشتر باشد.';
    }
    const stockNum = Number(stock.replace(/[,،\s]/g, ''));
    if (stock === '' || Number.isNaN(stockNum) || stockNum < 0) next.stock = 'موجودی باید عددی بزرگ‌تر یا مساوی صفر باشد.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        nameEn: nameEn.trim() || null,
        slug: slug.trim(),
        categoryId,
        shortDescription: shortDescription.trim() || null,
        description: description.trim(),
        material: material.trim() || null,
        dimensions: dimensions.trim() || null,
        care: care.trim() || null,
        sku: sku.trim(),
        price: Number(price.replace(/[,،\s]/g, '')),
        compareAtPrice: compareAtPrice.trim() ? Number(compareAtPrice.replace(/[,،\s]/g, '')) : null,
        stock: Number(stock.replace(/[,،\s]/g, '')),
        featured,
        bestseller,
        isNew,
        isActive,
        images: images.map((url, i) => ({ url, alt: name.trim(), sortOrder: i })),
        colors: colors.filter((c) => c.name.trim() && c.hex.trim()),
        sizes: sizes
          .split(/[,،]/)
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const res = await fetch(
        isEdit ? `/api/admin/products/${product?.id}` : '/api/admin/products',
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error || 'ذخیره محصول ناموفق بود.');

      router.push('/admin/products');
      router.refresh();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'ذخیره محصول ناموفق بود.' });
      setSaving(false);
    }
  }

  const err = (key: string) =>
    errors[key] ? <p className="mt-1.5 text-[11px] text-rose-700">{errors[key]}</p> : null;

  return (
    <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* ستون اصلی */}
      <div className="flex flex-col gap-6 lg:col-span-2">
        <section className="border border-line bg-white p-6">
          <h2 className="text-[15px] font-semibold text-ink">اطلاعات اصلی</h2>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="pf-name">نام محصول *</label>
              <input
                id="pf-name"
                className={cn('field', errors.name && 'border-rose-400')}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً کیف دستی چرم طبیعی"
              />
              {err('name')}
            </div>
            <div>
              <label className="label" htmlFor="pf-name-en">نام انگلیسی</label>
              <input
                id="pf-name-en"
                className="field"
                dir="ltr"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="Leather Handbag"
              />
            </div>
            <div>
              <label className="label" htmlFor="pf-slug">نامک (اسلاگ)</label>
              <input
                id="pf-slug"
                className="field"
                dir="ltr"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="خالی بگذارید تا خودکار ساخته شود"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="pf-category">دسته‌بندی *</label>
              <select
                id="pf-category"
                className={cn('field', errors.categoryId && 'border-rose-400')}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">انتخاب کنید…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {err('categoryId')}
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="pf-short">توضیح کوتاه</label>
              <input
                id="pf-short"
                className="field"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="یک جمله معرفی برای کارت محصول"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="pf-desc">توضیحات *</label>
              <textarea
                id="pf-desc"
                rows={6}
                className={cn('field', errors.description && 'border-rose-400')}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="توضیح کامل محصول…"
              />
              {err('description')}
            </div>
            <div>
              <label className="label" htmlFor="pf-material">جنس / متریال</label>
              <input
                id="pf-material"
                className="field"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="چرم طبیعی گاوی"
              />
            </div>
            <div>
              <label className="label" htmlFor="pf-dimensions">ابعاد</label>
              <input
                id="pf-dimensions"
                className="field"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                placeholder="۳۰ × ۲۲ × ۱۲ سانتی‌متر"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="pf-care">نگهداری</label>
              <input
                id="pf-care"
                className="field"
                value={care}
                onChange={(e) => setCare(e.target.value)}
                placeholder="از آب دور نگه دارید…"
              />
            </div>
          </div>
        </section>

        {/* تصاویر */}
        <section className="border border-line bg-white p-6">
          <h2 className="text-[15px] font-semibold text-ink">تصاویر</h2>
          <div className="mt-5 flex flex-col gap-3">
            {images.map((url, i) => (
              <div key={`${url}-${i}`} className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt=""
                  className="h-12 w-12 shrink-0 border border-line object-cover"
                />
                <input
                  readOnly
                  dir="ltr"
                  className="field !py-2 text-[12px] text-muted"
                  value={url}
                  aria-label={`تصویر ${i + 1}`}
                />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="btn-ghost !px-3 !py-2 text-rose-700 hover:!border-rose-400"
                  aria-label="حذف تصویر"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            <div className="flex items-stretch gap-0">
              <input
                className="field"
                dir="ltr"
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                placeholder="آدرس تصویر (https://…)"
                aria-label="آدرس تصویر جدید"
              />
              <button type="button" onClick={addImage} className="btn-outline !px-5 !py-3">
                <Plus size={14} />
                افزودن
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUpload(file);
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="btn-ghost disabled:opacity-50"
              >
                {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
                {uploading ? 'در حال بارگذاری…' : 'بارگذاری تصویر جدید (حداکثر ۶ مگابایت)'}
              </button>
              {uploadError ? <span className="text-[11px] text-rose-700">{uploadError}</span> : null}
            </div>
          </div>
        </section>

        {/* رنگ‌ها و سایزها */}
        <section className="border border-line bg-white p-6">
          <h2 className="text-[15px] font-semibold text-ink">رنگ‌ها و سایزها</h2>
          <div className="mt-5 flex flex-col gap-3">
            {colors.map((row, i) => (
              <div key={i} className="flex items-center gap-3">
                <input
                  className="field"
                  value={row.name}
                  onChange={(e) => updateColor(i, { name: e.target.value })}
                  placeholder="نام رنگ، مثلاً مشکی"
                  aria-label={`نام رنگ ${i + 1}`}
                />
                <input
                  type="color"
                  className="h-11 w-14 shrink-0 cursor-pointer border border-line bg-white p-1"
                  value={row.hex}
                  onChange={(e) => updateColor(i, { hex: e.target.value })}
                  aria-label={`کد رنگ ${i + 1}`}
                />
                <button
                  type="button"
                  onClick={() => setColors((prev) => prev.filter((_, idx) => idx !== i))}
                  className="btn-ghost !px-3 !py-2 text-rose-700 hover:!border-rose-400"
                  aria-label="حذف رنگ"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setColors((prev) => [...prev, { name: '', hex: '#211D1A' }])}
              className="btn-ghost self-start"
            >
              <Plus size={14} />
              افزودن رنگ
            </button>
            <div className="border-t border-line pt-4">
              <label className="label" htmlFor="pf-sizes">
                سایزها (با ویرگول جدا کنید)
              </label>
              <input
                id="pf-sizes"
                className="field"
                value={sizes}
                onChange={(e) => setSizes(e.target.value)}
                placeholder="مثلاً: ۳۸، ۳۹، ۴۰"
              />
              <p className="mt-1.5 text-[11px] text-muted">
                سایزها با تک‌تک رنگ‌ها ترکیب می‌شوند و به‌عنوان واریانت ذخیره می‌شوند.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* ستون کناری */}
      <div className="flex flex-col gap-6">
        <section className="border border-line bg-white p-6">
          <h2 className="text-[15px] font-semibold text-ink">قیمت و موجودی</h2>
          <div className="mt-5 flex flex-col gap-5">
            <div>
              <label className="label" htmlFor="pf-sku">کد کالا (SKU) *</label>
              <input
                id="pf-sku"
                dir="ltr"
                className={cn('field', errors.sku && 'border-rose-400')}
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="MJ-BAG-001"
              />
              {err('sku')}
            </div>
            <div>
              <label className="label" htmlFor="pf-price">قیمت (تومان) *</label>
              <input
                id="pf-price"
                inputMode="numeric"
                className={cn('field', errors.price && 'border-rose-400')}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="۴۹۰۰۰۰۰"
              />
              {err('price')}
            </div>
            <div>
              <label className="label" htmlFor="pf-compare">قیمت قبل از تخفیف (تومان)</label>
              <input
                id="pf-compare"
                inputMode="numeric"
                className={cn('field', errors.compareAtPrice && 'border-rose-400')}
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="اختیاری"
              />
              {err('compareAtPrice')}
            </div>
            <div>
              <label className="label" htmlFor="pf-stock">موجودی *</label>
              <input
                id="pf-stock"
                inputMode="numeric"
                className={cn('field', errors.stock && 'border-rose-400')}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
              {err('stock')}
            </div>
          </div>
        </section>

        <section className="border border-line bg-white p-6">
          <h2 className="text-[15px] font-semibold text-ink">وضعیت نمایش</h2>
          <div className="mt-4 flex flex-col gap-3">
            {[
              { key: 'featured', label: 'محصول ویژه', value: featured, set: setFeatured },
              { key: 'bestseller', label: 'پرفروش', value: bestseller, set: setBestseller },
              { key: 'isNew', label: 'جدید', value: isNew, set: setIsNew },
              { key: 'isActive', label: 'فعال (نمایش در فروشگاه)', value: isActive, set: setIsActive },
            ].map((row) => (
              <label key={row.key} className="flex cursor-pointer items-center gap-3 text-[13px] text-ink">
                <input
                  type="checkbox"
                  checked={row.value}
                  onChange={(e) => row.set(e.target.checked)}
                  className="h-4 w-4 accent-ink-900"
                />
                {row.label}
              </label>
            ))}
          </div>
        </section>

        {errors.form ? (
          <p className="border border-rose-200 bg-rose-50 px-4 py-3 text-[12px] text-rose-700">
            {errors.form}
          </p>
        ) : null}

        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          {saving ? 'در حال ذخیره…' : isEdit ? 'ذخیره تغییرات' : 'ایجاد محصول'}
        </button>
      </div>
    </form>
  );
}