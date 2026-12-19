'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { formatNumber, toFa } from '@/lib/format';
import { cn } from '@/lib/utils';

export type SlideItem = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  sortOrder: number;
  isActive: boolean;
};

export type BannerItem = {
  id: string;
  placement: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  sortOrder: number;
  isActive: boolean;
};

export type PostItem = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  categoryId: string;
  image: string;
  readMinutes: number;
  category?: { name: string } | null;
};

export type BlogCategoryItem = { id: string; name: string };

type ContentType = 'slides' | 'banners' | 'posts';

const TABS: { key: ContentType; label: string }[] = [
  { key: 'slides', label: 'اسلایدهای صفحه اصلی' },
  { key: 'banners', label: 'بنرها' },
  { key: 'posts', label: 'مقالات مجله' },
];

const PLACEMENTS: Record<string, string> = {
  'home-collection': 'بنر کالکشن صفحه اصلی',
  'home-promo': 'بنر تبلیغاتی صفحه اصلی',
};

const emptySlide = {
  eyebrow: '',
  title: '',
  description: '',
  ctaLabel: '',
  ctaHref: '',
  image: '',
  sortOrder: '0',
  isActive: true,
};

const emptyBanner = {
  placement: 'home-collection',
  title: '',
  subtitle: '',
  ctaLabel: '',
  ctaHref: '',
  image: '',
  sortOrder: '0',
  isActive: true,
};

const emptyPost = {
  title: '',
  slug: '',
  excerpt: '',
  body: '',
  categoryId: '',
  image: '',
  readMinutes: '5',
};

export function ContentManager({
  slides,
  banners,
  posts,
  blogCategories,
}: {
  slides: SlideItem[];
  banners: BannerItem[];
  posts: PostItem[];
  blogCategories: BlogCategoryItem[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<ContentType>('slides');
  const [editingId, setEditingId] = useState<Partial<Record<ContentType, string | null>>>({});
  const [slideForm, setSlideForm] = useState({ ...emptySlide });
  const [bannerForm, setBannerForm] = useState({ ...emptyBanner });
  const [postForm, setPostForm] = useState({ ...emptyPost });
  const [errors, setErrors] = useState<Partial<Record<ContentType, string>>>({});
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const editing = (type: ContentType) => editingId[type] ?? null;

  function resetForm(type: ContentType) {
    setEditingId((prev) => ({ ...prev, [type]: null }));
    if (type === 'slides') setSlideForm({ ...emptySlide });
    if (type === 'banners') setBannerForm({ ...emptyBanner });
    if (type === 'posts') setPostForm({ ...emptyPost });
  }

  async function saveItem(type: ContentType, payload: Record<string, unknown>) {
    if (saving) return;
    setSaving(true);
    setErrors((prev) => ({ ...prev, [type]: '' }));
    try {
      const id = editing(type);
      const res = await fetch(id ? `/api/admin/content/${type}/${id}` : `/api/admin/content/${type}`, {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error || 'ذخیره محتوا ناموفق بود.');
      resetForm(type);
      router.refresh();
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [type]: err instanceof Error ? err.message : 'ذخیره محتوا ناموفق بود.',
      }));
    } finally {
      setSaving(false);
    }
  }

  async function deleteItem(type: ContentType, id: string, label: string) {
    if (busyId) return;
    if (!window.confirm(`«${label}» حذف شود؟`)) return;
    setBusyId(id);
    setErrors((prev) => ({ ...prev, [type]: '' }));
    try {
      const res = await fetch(`/api/admin/content/${type}/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || 'حذف ناموفق بود.');
      }
      if (editing(type) === id) resetForm(type);
      router.refresh();
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [type]: err instanceof Error ? err.message : 'حذف ناموفق بود.',
      }));
    } finally {
      setBusyId(null);
    }
  }

  function toggleActive(type: ContentType, item: SlideItem | BannerItem) {
    void saveItem(type, { ...item, isActive: !item.isActive });
  }

  const field = cn('field');
  const saveBtn = (
    <button type="submit" disabled={saving} className="btn-primary">
      {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
      {saving ? 'در حال ذخیره…' : 'ذخیره'}
    </button>
  );

  return (
    <div className="mt-8">
      {/* تب‌ها */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              'whitespace-nowrap border-b-2 px-4 pb-3 pt-2 text-[13px] transition-colors',
              tab === t.key
                ? 'border-ink-900 font-medium text-ink'
                : 'border-transparent text-muted hover:text-ink'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {errors[tab] ? (
        <p className="mt-4 border border-rose-200 bg-rose-50 px-4 py-2.5 text-[12px] text-rose-700">
          {errors[tab]}
        </p>
      ) : null}

      {/* ===== اسلایدها ===== */}
      {tab === 'slides' ? (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <section className="border border-line bg-white p-6">
            <h2 className="text-[15px] font-semibold text-ink">
              {editing('slides') ? 'ویرایش اسلاید' : 'اسلاید جدید'}
            </h2>
            <form
              className="mt-5 flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                void saveItem('slides', {
                  ...slideForm,
                  sortOrder: Number(slideForm.sortOrder) || 0,
                });
              }}
            >
              <div>
                <label className="label" htmlFor="sl-eyebrow">عنوان کوچک (Eyebrow)</label>
                <input
                  id="sl-eyebrow"
                  className={field}
                  value={slideForm.eyebrow}
                  onChange={(e) => setSlideForm((f) => ({ ...f, eyebrow: e.target.value }))}
                  placeholder="کالکشن جدید"
                />
              </div>
              <div>
                <label className="label" htmlFor="sl-title">عنوان *</label>
                <input
                  id="sl-title"
                  className={field}
                  value={slideForm.title}
                  onChange={(e) => setSlideForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="زيبايی ماندگار"
                />
              </div>
              <div>
                <label className="label" htmlFor="sl-desc">توضیح</label>
                <textarea
                  id="sl-desc"
                  rows={3}
                  className={field}
                  value={slideForm.description}
                  onChange={(e) => setSlideForm((f) => ({ ...f, description: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="sl-cta-label">متن دکمه</label>
                  <input
                    id="sl-cta-label"
                    className={field}
                    value={slideForm.ctaLabel}
                    onChange={(e) => setSlideForm((f) => ({ ...f, ctaLabel: e.target.value }))}
                    placeholder="مشاهده کالکشن"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="sl-cta-href">لینک دکمه</label>
                  <input
                    id="sl-cta-href"
                    dir="ltr"
                    className={field}
                    value={slideForm.ctaHref}
                    onChange={(e) => setSlideForm((f) => ({ ...f, ctaHref: e.target.value }))}
                    placeholder="/shop"
                  />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="sl-image">آدرس تصویر *</label>
                <input
                  id="sl-image"
                  dir="ltr"
                  className={field}
                  value={slideForm.image}
                  onChange={(e) => setSlideForm((f) => ({ ...f, image: e.target.value }))}
                  placeholder="/images/editorial/hero-1.jpg"
                />
              </div>
              <div className="grid grid-cols-2 items-end gap-3">
                <div>
                  <label className="label" htmlFor="sl-order">ترتیب</label>
                  <input
                    id="sl-order"
                    inputMode="numeric"
                    className={field}
                    value={slideForm.sortOrder}
                    onChange={(e) => setSlideForm((f) => ({ ...f, sortOrder: e.target.value }))}
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2.5 pb-3 text-[12.5px] text-ink">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-ink-900"
                    checked={slideForm.isActive}
                    onChange={(e) => setSlideForm((f) => ({ ...f, isActive: e.target.checked }))}
                  />
                  فعال
                </label>
              </div>
              <div className="flex items-center gap-3">
                {saveBtn}
                {editing('slides') ? (
                  <button type="button" onClick={() => resetForm('slides')} className="btn-ghost">
                    <X size={14} />
                    انصراف
                  </button>
                ) : null}
              </div>
            </form>
          </section>

          <section className="lg:col-span-2">
            <div className="divide-y divide-line border border-line bg-white">
              {slides.length === 0 ? (
                <p className="px-5 py-10 text-center text-[12px] text-muted">اسلایدی ثبت نشده است.</p>
              ) : (
                slides.map((s) => (
                  <div key={s.id} className="flex items-center gap-4 px-5 py-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={s.image}
                      alt={s.title}
                      className="h-14 w-20 shrink-0 border border-line object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">{s.title}</p>
                      <p className="truncate text-[11px] text-muted">{s.eyebrow}</p>
                    </div>
                    <span className="text-[11px] text-muted">ترتیب {toFa(s.sortOrder)}</span>
                    <button
                      type="button"
                      onClick={() => toggleActive('slides', s)}
                      disabled={busyId === s.id || saving}
                      className={cn(
                        'border px-2 py-1 text-[10.5px] transition-colors',
                        s.isActive
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-line bg-cream-100 text-muted'
                      )}
                    >
                      {s.isActive ? 'فعال' : 'غیرفعال'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId((prev) => ({ ...prev, slides: s.id }));
                        setSlideForm({
                          eyebrow: s.eyebrow,
                          title: s.title,
                          description: s.description,
                          ctaLabel: s.ctaLabel,
                          ctaHref: s.ctaHref,
                          image: s.image,
                          sortOrder: String(s.sortOrder),
                          isActive: s.isActive,
                        });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="btn-ghost !px-3 !py-2"
                      aria-label={`ویرایش ${s.title}`}
                    >
                      <Pencil size={13} />
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem('slides', s.id, s.title)}
                      disabled={busyId === s.id}
                      className="btn-ghost !px-3 !py-2 text-rose-700 hover:!border-rose-400"
                      aria-label={`حذف ${s.title}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      ) : null}

      {/* ===== بنرها ===== */}
      {tab === 'banners' ? (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <section className="border border-line bg-white p-6">
            <h2 className="text-[15px] font-semibold text-ink">
              {editing('banners') ? 'ویرایش بنر' : 'بنر جدید'}
            </h2>
            <form
              className="mt-5 flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                void saveItem('banners', {
                  ...bannerForm,
                  sortOrder: Number(bannerForm.sortOrder) || 0,
                });
              }}
            >
              <div>
                <label className="label" htmlFor="bn-title">عنوان *</label>
                <input
                  id="bn-title"
                  className={field}
                  value={bannerForm.title}
                  onChange={(e) => setBannerForm((f) => ({ ...f, title: e.target.value }))}
                />
              </div>
              <div>
                <label className="label" htmlFor="bn-subtitle">زیرعنوان</label>
                <input
                  id="bn-subtitle"
                  className={field}
                  value={bannerForm.subtitle}
                  onChange={(e) => setBannerForm((f) => ({ ...f, subtitle: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="bn-cta-label">متن دکمه</label>
                  <input
                    id="bn-cta-label"
                    className={field}
                    value={bannerForm.ctaLabel}
                    onChange={(e) => setBannerForm((f) => ({ ...f, ctaLabel: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="bn-cta-href">لینک دکمه</label>
                  <input
                    id="bn-cta-href"
                    dir="ltr"
                    className={field}
                    value={bannerForm.ctaHref}
                    onChange={(e) => setBannerForm((f) => ({ ...f, ctaHref: e.target.value }))}
                    placeholder="/collections"
                  />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="bn-image">آدرس تصویر *</label>
                <input
                  id="bn-image"
                  dir="ltr"
                  className={field}
                  value={bannerForm.image}
                  onChange={(e) => setBannerForm((f) => ({ ...f, image: e.target.value }))}
                />
              </div>
              <div>
                <label className="label" htmlFor="bn-placement">محل نمایش</label>
                <select
                  id="bn-placement"
                  className={field}
                  value={bannerForm.placement}
                  onChange={(e) => setBannerForm((f) => ({ ...f, placement: e.target.value }))}
                >
                  {Object.entries(PLACEMENTS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 items-end gap-3">
                <div>
                  <label className="label" htmlFor="bn-order">ترتیب</label>
                  <input
                    id="bn-order"
                    inputMode="numeric"
                    className={field}
                    value={bannerForm.sortOrder}
                    onChange={(e) => setBannerForm((f) => ({ ...f, sortOrder: e.target.value }))}
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2.5 pb-3 text-[12.5px] text-ink">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-ink-900"
                    checked={bannerForm.isActive}
                    onChange={(e) => setBannerForm((f) => ({ ...f, isActive: e.target.checked }))}
                  />
                  فعال
                </label>
              </div>
              <div className="flex items-center gap-3">
                {saveBtn}
                {editing('banners') ? (
                  <button type="button" onClick={() => resetForm('banners')} className="btn-ghost">
                    <X size={14} />
                    انصراف
                  </button>
                ) : null}
              </div>
            </form>
          </section>

          <section className="lg:col-span-2">
            <div className="divide-y divide-line border border-line bg-white">
              {banners.length === 0 ? (
                <p className="px-5 py-10 text-center text-[12px] text-muted">بنری ثبت نشده است.</p>
              ) : (
                banners.map((b) => (
                  <div key={b.id} className="flex items-center gap-4 px-5 py-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={b.image}
                      alt={b.title}
                      className="h-14 w-20 shrink-0 border border-line object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">{b.title}</p>
                      <p className="truncate text-[11px] text-muted">
                        {PLACEMENTS[b.placement] ?? b.placement} — ترتیب {toFa(b.sortOrder)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleActive('banners', b)}
                      disabled={busyId === b.id || saving}
                      className={cn(
                        'border px-2 py-1 text-[10.5px] transition-colors',
                        b.isActive
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-line bg-cream-100 text-muted'
                      )}
                    >
                      {b.isActive ? 'فعال' : 'غیرفعال'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId((prev) => ({ ...prev, banners: b.id }));
                        setBannerForm({
                          placement: b.placement,
                          title: b.title,
                          subtitle: b.subtitle,
                          ctaLabel: b.ctaLabel,
                          ctaHref: b.ctaHref,
                          image: b.image,
                          sortOrder: String(b.sortOrder),
                          isActive: b.isActive,
                        });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="btn-ghost !px-3 !py-2"
                      aria-label={`ویرایش ${b.title}`}
                    >
                      <Pencil size={13} />
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem('banners', b.id, b.title)}
                      disabled={busyId === b.id}
                      className="btn-ghost !px-3 !py-2 text-rose-700 hover:!border-rose-400"
                      aria-label={`حذف ${b.title}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      ) : null}

      {/* ===== مقالات ===== */}
      {tab === 'posts' ? (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <section className="border border-line bg-white p-6">
            <h2 className="text-[15px] font-semibold text-ink">
              {editing('posts') ? 'ویرایش مقاله' : 'مقاله جدید'}
            </h2>
            <form
              className="mt-5 flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                void saveItem('posts', {
                  ...postForm,
                  readMinutes: Number(postForm.readMinutes) || 5,
                });
              }}
            >
              <div>
                <label className="label" htmlFor="bp-title">عنوان *</label>
                <input
                  id="bp-title"
                  className={field}
                  value={postForm.title}
                  onChange={(e) => setPostForm((f) => ({ ...f, title: e.target.value }))}
                />
              </div>
              <div>
                <label className="label" htmlFor="bp-slug">نامک (اسلاگ)</label>
                <input
                  id="bp-slug"
                  dir="ltr"
                  className={field}
                  value={postForm.slug}
                  onChange={(e) => setPostForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder="خالی بگذارید تا خودکار ساخته شود"
                />
              </div>
              <div>
                <label className="label" htmlFor="bp-excerpt">خلاصه</label>
                <textarea
                  id="bp-excerpt"
                  rows={2}
                  className={field}
                  value={postForm.excerpt}
                  onChange={(e) => setPostForm((f) => ({ ...f, excerpt: e.target.value }))}
                />
              </div>
              <div>
                <label className="label" htmlFor="bp-body">متن کامل *</label>
                <textarea
                  id="bp-body"
                  rows={6}
                  className={field}
                  value={postForm.body}
                  onChange={(e) => setPostForm((f) => ({ ...f, body: e.target.value }))}
                />
              </div>
              <div>
                <label className="label" htmlFor="bp-image">آدرس تصویر *</label>
                <input
                  id="bp-image"
                  dir="ltr"
                  className={field}
                  value={postForm.image}
                  onChange={(e) => setPostForm((f) => ({ ...f, image: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="bp-category">دسته مجله *</label>
                  <select
                    id="bp-category"
                    className={field}
                    value={postForm.categoryId}
                    onChange={(e) => setPostForm((f) => ({ ...f, categoryId: e.target.value }))}
                  >
                    <option value="">انتخاب کنید…</option>
                    {blogCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="bp-read">زمان مطالعه (دقیقه)</label>
                  <input
                    id="bp-read"
                    inputMode="numeric"
                    className={field}
                    value={postForm.readMinutes}
                    onChange={(e) => setPostForm((f) => ({ ...f, readMinutes: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                {saveBtn}
                {editing('posts') ? (
                  <button type="button" onClick={() => resetForm('posts')} className="btn-ghost">
                    <X size={14} />
                    انصراف
                  </button>
                ) : null}
              </div>
            </form>
          </section>

          <section className="lg:col-span-2">
            <div className="divide-y divide-line border border-line bg-white">
              {posts.length === 0 ? (
                <p className="px-5 py-10 text-center text-[12px] text-muted">مقاله‌ای ثبت نشده است.</p>
              ) : (
                posts.map((p) => (
                  <div key={p.id} className="flex items-center gap-4 px-5 py-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.image}
                      alt={p.title}
                      className="h-14 w-20 shrink-0 border border-line object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">{p.title}</p>
                      <p className="truncate text-[11px] text-muted">
                        {p.category?.name ?? 'بدون دسته'} — {formatNumber(p.readMinutes)} دقیقه مطالعه
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId((prev) => ({ ...prev, posts: p.id }));
                        setPostForm({
                          title: p.title,
                          slug: p.slug,
                          excerpt: p.excerpt,
                          body: p.body,
                          categoryId: p.categoryId,
                          image: p.image,
                          readMinutes: String(p.readMinutes),
                        });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="btn-ghost !px-3 !py-2"
                      aria-label={`ویرایش ${p.title}`}
                    >
                      <Pencil size={13} />
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem('posts', p.id, p.title)}
                      disabled={busyId === p.id}
                      className="btn-ghost !px-3 !py-2 text-rose-700 hover:!border-rose-400"
                      aria-label={`حذف ${p.title}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>
            {blogCategories.length === 0 ? (
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
                <Plus size={12} />
                برای ایجاد مقاله، ابتدا باید دسته مجله وجود داشته باشد.
              </p>
            ) : null}
          </section>
        </div>
      ) : null}
    </div>
  );
}