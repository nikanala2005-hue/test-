import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useContent } from '../../context/ContentContext.jsx';
import { useDocumentTitle } from '../../hooks/useReveal.js';

function Field({ label, value, onChange, textarea = false, dir }) {
  return (
    <div>
      <label className="label">{label}</label>
      {textarea ? (
        <textarea className="field" rows={2} dir={dir} value={value || ''} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input className="field" dir={dir} value={value || ''} onChange={(event) => onChange(event.target.value)} />
      )}
    </div>
  );
}

export default function AdminContent() {
  useDocumentTitle('محتوای سایت');
  const { push } = useToast();
  const { refresh } = useContent();
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api('/admin/settings')
      .then(setSettings)
      .catch((err) => push({ title: 'خطا', description: err.message, variant: 'error' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setPath = (path, value) => {
    setSettings((prev) => {
      const clone = JSON.parse(JSON.stringify(prev));
      let cursor = clone;
      for (let index = 0; index < path.length - 1; index += 1) {
        if (cursor[path[index]] === undefined) cursor[path[index]] = {};
        cursor = cursor[path[index]];
      }
      cursor[path[path.length - 1]] = value;
      return clone;
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      const updated = await api('/admin/settings', { method: 'PUT', body: settings });
      setSettings(updated);
      await refresh();
      push({ title: 'محتوای سایت ذخیره شد', description: 'تغییرات بلافاصله در فروشگاه نمایش داده می‌شود.' });
    } catch (err) {
      push({ title: 'ذخیره انجام نشد', description: err.message, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[17px] font-extrabold text-ink">محتوای صفحه اصلی</h1>
          <p className="text-[11px] text-muted">متن‌ها و بنرهای سایت را ویرایش کنید؛ تغییرات فوری اعمال می‌شوند.</p>
        </div>
        <button type="button" onClick={save} disabled={saving} className="btn-primary">
          {saving ? 'در حال ذخیره…' : 'ذخیره تغییرات'}
        </button>
      </div>

      <section className="rounded-xl border border-line bg-white p-4">
        <h2 className="mb-3 text-[13px] font-bold text-ink">نوار اعلان بالای سایت</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {(settings.announcement?.messages || []).map((message, index) => (
            <Field
              key={`announcement-${index}`}
              label={`پیام ${index + 1}`}
              value={message.text}
              onChange={(value) => setPath(['announcement', 'messages', index, 'text'], value)}
            />
          ))}
          <Field
            label="کد تخفیف نمایشی (وسط نوار)"
            dir="ltr"
            value={settings.announcement?.messages?.[1]?.badge}
            onChange={(value) => setPath(['announcement', 'messages', 1, 'badge'], value)}
          />
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-4">
        <h2 className="mb-3 text-[13px] font-bold text-ink">بخش هیرو (بنر اصلی)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="برچسب کوچک" value={settings.hero?.label} onChange={(value) => setPath(['hero', 'label'], value)} />
          <Field label="خط اول تیتر" value={settings.hero?.title} onChange={(value) => setPath(['hero', 'title'], value)} />
          <Field label="خط دوم تیتر" value={settings.hero?.titleLine2} onChange={(value) => setPath(['hero', 'titleLine2'], value)} />
          <Field label="تیتر سبز" value={settings.hero?.accent} onChange={(value) => setPath(['hero', 'accent'], value)} />
          <div className="sm:col-span-2">
            <Field
              label="توضیحات"
              textarea
              value={settings.hero?.description}
              onChange={(value) => setPath(['hero', 'description'], value)}
            />
          </div>
          <Field
            label="دکمه اصلی — متن"
            value={settings.hero?.primaryCta?.label}
            onChange={(value) => setPath(['hero', 'primaryCta', 'label'], value)}
          />
          <Field
            label="دکمه اصلی — لینک"
            dir="ltr"
            value={settings.hero?.primaryCta?.href}
            onChange={(value) => setPath(['hero', 'primaryCta', 'href'], value)}
          />
          <Field
            label="دکمه دوم — متن"
            value={settings.hero?.secondaryCta?.label}
            onChange={(value) => setPath(['hero', 'secondaryCta', 'label'], value)}
          />
          <Field
            label="دکمه دوم — لینک"
            dir="ltr"
            value={settings.hero?.secondaryCta?.href}
            onChange={(value) => setPath(['hero', 'secondaryCta', 'href'], value)}
          />
          <Field label="تصویر هیرو" dir="ltr" value={settings.hero?.image} onChange={(value) => setPath(['hero', 'image'], value)} />
          <Field
            label="نام محصول روی تصویر"
            dir="ltr"
            value={settings.hero?.product?.name}
            onChange={(value) => setPath(['hero', 'product', 'name'], value)}
          />
          <Field
            label="توضیح محصول"
            value={settings.hero?.product?.description}
            onChange={(value) => setPath(['hero', 'product', 'description'], value)}
          />
          <Field
            label="لینک محصول"
            dir="ltr"
            value={settings.hero?.product?.href}
            onChange={(value) => setPath(['hero', 'product', 'href'], value)}
          />
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-4">
        <h2 className="mb-3 text-[13px] font-bold text-ink">نوار مزایای خرید</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {(settings.services || []).map((service, index) => (
            <div key={`service-${index}`} className="space-y-2 rounded-lg bg-offwhite p-3">
              <Field
                label={`عنوان ${index + 1}`}
                value={service.title}
                onChange={(value) => setPath(['services', index, 'title'], value)}
              />
              <Field
                label="توضیح"
                value={service.description}
                onChange={(value) => setPath(['services', index, 'description'], value)}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-4">
        <h2 className="mb-3 text-[13px] font-bold text-ink">عنوان بخش‌ها</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="عنوان دسته‌بندی‌ها"
            value={settings.categories?.title}
            onChange={(value) => setPath(['categories', 'title'], value)}
          />
          <Field
            label="عنوان پرفروش‌ترین‌ها"
            value={settings.bestsellers?.title}
            onChange={(value) => setPath(['bestsellers', 'title'], value)}
          />
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-4">
        <h2 className="mb-3 text-[13px] font-bold text-ink">بنر تبلیغاتی ۱ (مشکی)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="تیتر"
            value={settings.promos?.limited?.title}
            onChange={(value) => setPath(['promos', 'limited', 'title'], value)}
          />
          <Field
            label="تیتر سبز"
            value={settings.promos?.limited?.accent}
            onChange={(value) => setPath(['promos', 'limited', 'accent'], value)}
          />
          <div className="sm:col-span-2">
            <Field
              label="توضیحات"
              textarea
              value={settings.promos?.limited?.description}
              onChange={(value) => setPath(['promos', 'limited', 'description'], value)}
            />
          </div>
          <Field
            label="متن دکمه"
            value={settings.promos?.limited?.cta}
            onChange={(value) => setPath(['promos', 'limited', 'cta'], value)}
          />
          <Field
            label="لینک دکمه"
            dir="ltr"
            value={settings.promos?.limited?.href}
            onChange={(value) => setPath(['promos', 'limited', 'href'], value)}
          />
          <Field
            label="تصویر"
            dir="ltr"
            value={settings.promos?.limited?.image}
            onChange={(value) => setPath(['promos', 'limited', 'image'], value)}
          />
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-4">
        <h2 className="mb-3 text-[13px] font-bold text-ink">بنر تبلیغاتی ۲ (استراید کلاب)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field
              label="تیتر"
              value={settings.promos?.club?.title}
              onChange={(value) => setPath(['promos', 'club', 'title'], value)}
            />
          </div>
          <div className="sm:col-span-2">
            <Field
              label="توضیحات"
              textarea
              value={settings.promos?.club?.description}
              onChange={(value) => setPath(['promos', 'club', 'description'], value)}
            />
          </div>
          <Field
            label="متن دکمه"
            value={settings.promos?.club?.cta}
            onChange={(value) => setPath(['promos', 'club', 'cta'], value)}
          />
          <Field
            label="لینک دکمه"
            dir="ltr"
            value={settings.promos?.club?.href}
            onChange={(value) => setPath(['promos', 'club', 'href'], value)}
          />
          <Field
            label="تصویر"
            dir="ltr"
            value={settings.promos?.club?.image}
            onChange={(value) => setPath(['promos', 'club', 'image'], value)}
          />
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-4">
        <h2 className="mb-3 text-[13px] font-bold text-ink">خبرنامه</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="تیتر"
            value={settings.newsletter?.title}
            onChange={(value) => setPath(['newsletter', 'title'], value)}
          />
          <Field
            label="متن دکمه"
            value={settings.newsletter?.button}
            onChange={(value) => setPath(['newsletter', 'button'], value)}
          />
          <Field
            label="توضیحات"
            value={settings.newsletter?.description}
            onChange={(value) => setPath(['newsletter', 'description'], value)}
          />
          <Field
            label="متن جایگاه ورودی"
            value={settings.newsletter?.placeholder}
            onChange={(value) => setPath(['newsletter', 'placeholder'], value)}
          />
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-4">
        <h2 className="mb-3 text-[13px] font-bold text-ink">فوتر</h2>
        <div className="grid gap-3">
          <Field
            label="توضیحات برند"
            textarea
            value={settings.footer?.description}
            onChange={(value) => setPath(['footer', 'description'], value)}
          />
          <Field
            label="متن کپی‌رایت"
            value={settings.footer?.copyright}
            onChange={(value) => setPath(['footer', 'copyright'], value)}
          />
        </div>
      </section>

      <div className="flex justify-end">
        <button type="button" onClick={save} disabled={saving} className="btn-primary">
          {saving ? 'در حال ذخیره…' : 'ذخیره تغییرات'}
        </button>
      </div>
    </div>
  );
}
