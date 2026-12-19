'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { formatNumber, toFa } from '@/lib/format';
import { cn } from '@/lib/utils';

export type CategoryRow = {
  id: string;
  name: string;
  nameEn: string | null;
  slug: string;
  group: string;
  image: string | null;
  _count: { products: number };
};

const GROUPS: Record<string, string> = {
  bags: 'کیف',
  shoes: 'کفش',
  accessories: 'اکسسوری',
};

export function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [group, setGroup] = useState('bags');
  const [image, setImage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'نام دسته‌بندی الزامی است.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim(),
          nameEn: nameEn.trim() || null,
          group,
          image: image.trim() || null,
        }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error || 'ایجاد دسته‌بندی ناموفق بود.');
      setName('');
      setSlug('');
      setNameEn('');
      setImage('');
      router.refresh();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'ایجاد دسته‌بندی ناموفق بود.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, catName: string) {
    if (deletingId) return;
    if (!window.confirm(`دسته‌بندی «${catName}» حذف شود؟`)) return;
    setDeletingId(id);
    setErrors({});
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || 'حذف دسته‌بندی ناموفق بود.');
      }
      router.refresh();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'حذف دسته‌بندی ناموفق بود.' });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* فرم ایجاد */}
      <section className="border border-line bg-white p-6 lg:col-span-1">
        <h2 className="text-[15px] font-semibold text-ink">افزودن دسته‌بندی جدید</h2>
        <form onSubmit={handleCreate} className="mt-5 flex flex-col gap-4">
          <div>
            <label className="label" htmlFor="cm-name">نام *</label>
            <input
              id="cm-name"
              className={cn('field', errors.name && 'border-rose-400')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثلاً کیف دوشی"
            />
            {errors.name ? <p className="mt-1.5 text-[11px] text-rose-700">{errors.name}</p> : null}
          </div>
          <div>
            <label className="label" htmlFor="cm-slug">نامک (اسلاگ)</label>
            <input
              id="cm-slug"
              dir="ltr"
              className="field"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="خالی بگذارید تا خودکار ساخته شود"
            />
          </div>
          <div>
            <label className="label" htmlFor="cm-name-en">نام انگلیسی</label>
            <input
              id="cm-name-en"
              dir="ltr"
              className="field"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder="Shoulder Bags"
            />
          </div>
          <div>
            <label className="label" htmlFor="cm-group">گروه</label>
            <select
              id="cm-group"
              className="field"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
            >
              {Object.entries(GROUPS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="cm-image">آدرس تصویر</label>
            <input
              id="cm-image"
              dir="ltr"
              className="field"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="/images/categories/bag.jpg"
            />
          </div>
          {errors.form ? (
            <p className="border border-rose-200 bg-rose-50 px-4 py-2.5 text-[12px] text-rose-700">
              {errors.form}
            </p>
          ) : null}
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
            {saving ? 'در حال ذخیره…' : 'افزودن دسته‌بندی'}
          </button>
        </form>
      </section>

      {/* لیست */}
      <section className="lg:col-span-2">
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[560px] text-right text-[13px]">
            <thead>
              <tr className="border-b border-line bg-cream-50 text-[11px] text-muted">
                <th className="px-4 py-3 font-medium">تصویر</th>
                <th className="px-4 py-3 font-medium">نام</th>
                <th className="px-4 py-3 font-medium">نامک</th>
                <th className="px-4 py-3 font-medium">گروه</th>
                <th className="px-4 py-3 font-medium">تعداد محصول</th>
                <th className="px-4 py-3 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[12px] text-muted">
                    دسته‌بندی‌ای ثبت نشده است.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id} className="border-b border-line/70 last:border-0">
                    <td className="px-4 py-3">
                      {cat.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="h-12 w-12 border border-line object-cover"
                        />
                      ) : (
                        <span className="flex h-12 w-12 items-center justify-center border border-line bg-cream-100 text-[10px] text-muted">
                          بدون عکس
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-ink">{cat.name}</span>
                      {cat.nameEn ? (
                        <span className="block text-[11px] text-muted">{cat.nameEn}</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-[12px] text-muted">
                      <span dir="ltr">{toFa(cat.slug)}</span>
                    </td>
                    <td className="px-4 py-3 text-[12px] text-ink">{GROUPS[cat.group] ?? cat.group}</td>
                    <td className="px-4 py-3 text-[12px] text-ink">{formatNumber(cat._count.products)}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleDelete(cat.id, cat.name)}
                        disabled={deletingId === cat.id}
                        className="inline-flex items-center gap-1 text-[12px] text-rose-700 underline-offset-4 hover:underline disabled:opacity-50"
                      >
                        {deletingId === cat.id ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Trash2 size={12} />
                        )}
                        حذف
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}