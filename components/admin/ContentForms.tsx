"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteSubscriberAction,
  saveBannerAction,
  saveCampaignAction,
  saveHeroSlideAction,
} from "@/lib/actions/admin";
import { formatFaDate } from "@/lib/format";

type HeroSlide = {
  id: string;
  title: string;
  subtitle: string;
  badge: string | null;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  theme: string;
  sortOrder: number;
  isActive: boolean;
};

type Banner = {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  theme: string;
  sortOrder: number;
  isActive: boolean;
};

type Campaign = {
  id: string;
  title: string;
  description: string | null;
  image: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  endsAt: Date | string;
  isActive: boolean;
};

type Subscriber = {
  id: string;
  email: string;
  createdAt: Date | string;
};

function StatusChip({ active }: { active: boolean }) {
  return (
    <span className={`chip text-[9px] ${active ? "bg-primary-tint text-primary" : "bg-cream text-muted"}`}>
      {active ? "فعال" : "غیرفعال"}
    </span>
  );
}

function toDatetimeLocal(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function HeroSlidesManager({ slides }: { slides: HeroSlide[] }) {
  const [editing, setEditing] = useState<HeroSlide | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [image, setImage] = useState("");
  const [state, formAction, pending] = useActionState(saveHeroSlideAction, null);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      setEditing(null);
      setImage("");
      setFormKey((k) => k + 1);
      router.refresh();
    }
  }, [state, router]);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          onClick={() => {
            setEditing(null);
            setImage("");
            setFormKey((k) => k + 1);
          }}
          className="btn-outline px-4 py-2 text-xs"
        >
          <Plus size={14} /> اسلاید جدید
        </button>
      </div>

      <form action={formAction} key={formKey} className="space-y-3 rounded-2xl border border-line bg-cream/30 p-4">
        <p className="text-[13px] font-bold">{editing ? "ویرایش اسلاید" : "اسلاید جدید"}</p>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="label text-[13px]">عنوان</span>
            <input name="title" defaultValue={editing?.title ?? ""} required className="input" />
          </label>
          <label className="block">
            <span className="label text-[13px]">زیرعنوان</span>
            <input name="subtitle" defaultValue={editing?.subtitle ?? ""} className="input" />
          </label>
          <label className="block">
            <span className="label text-[13px]">برچسب گوشه اسلاید</span>
            <input name="badge" defaultValue={editing?.badge ?? ""} className="input" placeholder="جدید" />
          </label>
          <label className="block">
            <span className="label text-[13px]">متن دکمه</span>
            <input name="ctaLabel" defaultValue={editing?.ctaLabel ?? "مشاهده محصولات"} className="input" />
          </label>
          <label className="block">
            <span className="label text-[13px]">نشانی دکمه</span>
            <input
              name="ctaHref"
              defaultValue={editing?.ctaHref ?? "/products"}
              dir="ltr"
              className="input"
              placeholder="/products"
            />
          </label>
          <label className="block">
            <span className="label text-[13px]">تصویر (نشانی)</span>
            <input
              name="image"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              required
              dir="ltr"
              className="input"
              placeholder="/images/hero/slide.svg"
            />
          </label>
          <label className="block">
            <span className="label text-[13px]">تم اسلاید</span>
            <select name="theme" defaultValue={editing?.theme ?? "blue"} className="input">
              <option value="blue">آبی</option>
              <option value="pink">صورتی</option>
              <option value="cream">کرم</option>
            </select>
          </label>
          <label className="block">
            <span className="label text-[13px]">ترتیب نمایش</span>
            <input name="sortOrder" type="number" defaultValue={editing?.sortOrder ?? 0} className="input" />
          </label>
        </div>
        {image && (
          <img
            src={image}
            alt="پیش‌نمایش اسلاید"
            className="h-24 w-full rounded-xl border border-line object-cover"
          />
        )}
        <label className="flex items-center gap-2">
          <input name="isActive" type="checkbox" defaultChecked={editing?.isActive ?? true} className="h-4 w-4 accent-[#713ba7]" />
          <span className="text-[12px] text-ink">نمایش در صفحه اصلی</span>
        </label>
        {state?.error && <p className="text-[11px] text-red-600">{state.error}</p>}
        {state?.success && <p className="text-[11px] font-semibold text-turquoise">{state.success}</p>}
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-xs">
          {pending && <Loader2 size={14} className="animate-spin" />} ذخیره اسلاید
        </button>
      </form>

      {slides.length === 0 ? (
        <p className="text-[11px] text-muted">هنوز اسلایدهایی ثبت نشده است.</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
          {slides.map((s) => (
            <li key={s.id} className="flex items-center gap-3 px-3 py-2.5">
              <img
                src={s.image}
                alt={s.title}
                width={72}
                height={40}
                loading="lazy"
                className="h-10 w-[72px] rounded-lg border border-line object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-bold">{s.title}</p>
                <p className="truncate text-[10px] text-muted">{s.subtitle}</p>
              </div>
              <StatusChip active={s.isActive} />
              <button
                onClick={() => {
                  setEditing(s);
                  setImage(s.image);
                }}
                className="rounded-lg border border-line p-1.5 text-muted hover:text-primary"
                aria-label="ویرایش اسلاید"
              >
                <Pencil size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function BannersManager({ banners }: { banners: Banner[] }) {
  const [editing, setEditing] = useState<Banner | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [image, setImage] = useState("");
  const [state, formAction, pending] = useActionState(saveBannerAction, null);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      setEditing(null);
      setImage("");
      setFormKey((k) => k + 1);
      router.refresh();
    }
  }, [state, router]);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          onClick={() => {
            setEditing(null);
            setImage("");
            setFormKey((k) => k + 1);
          }}
          className="btn-outline px-4 py-2 text-xs"
        >
          <Plus size={14} /> بنر جدید
        </button>
      </div>

      <form action={formAction} key={formKey} className="space-y-3 rounded-2xl border border-line bg-cream/30 p-4">
        <p className="text-[13px] font-bold">{editing ? "ویرایش بنر" : "بنر جدید"}</p>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="label text-[13px]">عنوان</span>
            <input name="title" defaultValue={editing?.title ?? ""} required className="input" />
          </label>
          <label className="block">
            <span className="label text-[13px]">توضیح کوتاه</span>
            <input name="description" defaultValue={editing?.description ?? ""} className="input" />
          </label>
          <label className="block">
            <span className="label text-[13px]">متن دکمه</span>
            <input name="ctaLabel" defaultValue={editing?.ctaLabel ?? "مشاهده"} className="input" />
          </label>
          <label className="block">
            <span className="label text-[13px]">نشانی دکمه</span>
            <input
              name="ctaHref"
              defaultValue={editing?.ctaHref ?? "/products"}
              dir="ltr"
              className="input"
              placeholder="/products"
            />
          </label>
          <label className="block">
            <span className="label text-[13px]">تصویر (نشانی)</span>
            <input
              name="image"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              required
              dir="ltr"
              className="input"
              placeholder="/images/banners/sale.jpg"
            />
          </label>
          <label className="block">
            <span className="label text-[13px]">تم بنر</span>
            <select name="theme" defaultValue={editing?.theme ?? "pink"} className="input">
              <option value="pink">صورتی</option>
              <option value="turquoise">فیروزه‌ای</option>
              <option value="yellow">زرد</option>
              <option value="blue">آبی</option>
            </select>
          </label>
          <label className="block">
            <span className="label text-[13px]">ترتیب نمایش</span>
            <input name="sortOrder" type="number" defaultValue={editing?.sortOrder ?? 0} className="input" />
          </label>
        </div>
        {image && (
          <img src={image} alt="پیش‌نمایش بنر" className="h-24 w-full rounded-xl border border-line object-cover" />
        )}
        <label className="flex items-center gap-2">
          <input name="isActive" type="checkbox" defaultChecked={editing?.isActive ?? true} className="h-4 w-4 accent-[#713ba7]" />
          <span className="text-[12px] text-ink">نمایش در صفحه اصلی</span>
        </label>
        {state?.error && <p className="text-[11px] text-red-600">{state.error}</p>}
        {state?.success && <p className="text-[11px] font-semibold text-turquoise">{state.success}</p>}
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-xs">
          {pending && <Loader2 size={14} className="animate-spin" />} ذخیره بنر
        </button>
      </form>

      {banners.length === 0 ? (
        <p className="text-[11px] text-muted">هنوز بنری ثبت نشده است.</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
          {banners.map((b) => (
            <li key={b.id} className="flex items-center gap-3 px-3 py-2.5">
              <img
                src={b.image}
                alt={b.title}
                width={56}
                height={40}
                loading="lazy"
                className="h-10 w-14 rounded-lg border border-line object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-bold">{b.title}</p>
                <p className="truncate text-[10px] text-muted">{b.description}</p>
              </div>
              <StatusChip active={b.isActive} />
              <button
                onClick={() => {
                  setEditing(b);
                  setImage(b.image);
                }}
                className="rounded-lg border border-line p-1.5 text-muted hover:text-primary"
                aria-label="ویرایش بنر"
              >
                <Pencil size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function CampaignManager({ campaigns }: { campaigns: Campaign[] }) {
  const [editing, setEditing] = useState<Campaign | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [image, setImage] = useState("");
  const [state, formAction, pending] = useActionState(saveCampaignAction, null);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      setEditing(null);
      setImage("");
      setFormKey((k) => k + 1);
      router.refresh();
    }
  }, [state, router]);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          onClick={() => {
            setEditing(null);
            setImage("");
            setFormKey((k) => k + 1);
          }}
          className="btn-outline px-4 py-2 text-xs"
        >
          <Plus size={14} /> کمپین جدید
        </button>
      </div>

      <form action={formAction} key={formKey} className="space-y-3 rounded-2xl border border-line bg-cream/30 p-4">
        <p className="text-[13px] font-bold">{editing ? "ویرایش کمپین" : "کمپین جدید"}</p>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="label text-[13px]">عنوان</span>
            <input name="title" defaultValue={editing?.title ?? ""} required className="input" />
          </label>
          <label className="block">
            <span className="label text-[13px]">توضیح</span>
            <input name="description" defaultValue={editing?.description ?? ""} className="input" />
          </label>
          <label className="block">
            <span className="label text-[13px]">تصویر (نشانی)</span>
            <input
              name="image"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              dir="ltr"
              className="input"
              placeholder="/images/campaigns/summer.jpg"
            />
          </label>
          <label className="block">
            <span className="label text-[13px]">تاریخ پایان</span>
            <input
              name="endsAt"
              type="datetime-local"
              defaultValue={editing ? toDatetimeLocal(editing.endsAt) : ""}
              required
              dir="ltr"
              className="input"
            />
          </label>
          <label className="block">
            <span className="label text-[13px]">متن دکمه</span>
            <input name="ctaLabel" defaultValue={editing?.ctaLabel ?? ""} className="input" />
          </label>
          <label className="block">
            <span className="label text-[13px]">نشانی دکمه</span>
            <input name="ctaHref" defaultValue={editing?.ctaHref ?? ""} dir="ltr" className="input" placeholder="/products" />
          </label>
        </div>
        {image && (
          <img src={image} alt="پیش‌نمایش کمپین" className="h-24 w-full rounded-xl border border-line object-cover" />
        )}
        <label className="flex items-center gap-2">
          <input name="isActive" type="checkbox" defaultChecked={editing?.isActive ?? true} className="h-4 w-4 accent-[#713ba7]" />
          <span className="text-[12px] text-ink">فعال باشد</span>
        </label>
        {state?.error && <p className="text-[11px] text-red-600">{state.error}</p>}
        {state?.success && <p className="text-[11px] font-semibold text-turquoise">{state.success}</p>}
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-xs">
          {pending && <Loader2 size={14} className="animate-spin" />} ذخیره کمپین
        </button>
      </form>

      {campaigns.length === 0 ? (
        <p className="text-[11px] text-muted">هنوز کمپینی ثبت نشده است.</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
          {campaigns.map((c) => {
            const running = new Date(c.endsAt).getTime() > Date.now();
            return (
              <li key={c.id} className="flex items-center gap-3 px-3 py-2.5">
                {c.image && (
                  <img
                    src={c.image}
                    alt={c.title}
                    width={56}
                    height={40}
                    loading="lazy"
                    className="h-10 w-14 rounded-lg border border-line object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-bold">{c.title}</p>
                  <p className="text-[10px] text-muted">پایان: {formatFaDate(c.endsAt)}</p>
                </div>
                <span
                  className={`chip text-[9px] ${
                    running ? "bg-primary-tint text-primary" : "bg-cream text-muted"
                  }`}
                >
                  {running ? "در حال اجرا" : "پایان‌یافته"}
                </span>
                <StatusChip active={c.isActive} />
                <button
                  onClick={() => {
                    setEditing(c);
                    setImage(c.image ?? "");
                  }}
                  className="rounded-lg border border-line p-1.5 text-muted hover:text-primary"
                  aria-label="ویرایش کمپین"
                >
                  <Pencil size={13} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function SubscribersList({ subscribers }: { subscribers: Subscriber[] }) {
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="space-y-3">
      {subscribers.length === 0 ? (
        <p className="text-[11px] text-muted">هنوز کسی در خبرنامه عضو نشده است.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-[12px]">
            <thead className="bg-cream/70 text-[11px] text-muted">
              <tr>
                <th className="px-3 py-2.5 text-right font-medium">ایمیل</th>
                <th className="px-3 py-2.5 text-right font-medium">تاریخ عضویت</th>
                <th className="px-3 py-2.5 text-right font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {subscribers.map((s) => (
                <tr key={s.id}>
                  <td className="px-3 py-2.5" dir="ltr">
                    {s.email}
                  </td>
                  <td className="px-3 py-2.5 text-muted">{formatFaDate(s.createdAt)}</td>
                  <td className="px-3 py-2.5">
                    <button
                      onClick={() =>
                        startTransition(async () => {
                          const res = await deleteSubscriberAction(s.id);
                          if (res.ok) {
                            toast.success("مشترک حذف شد.");
                            router.refresh();
                          } else toast.error("حذف مشترک انجام نشد.");
                        })
                      }
                      disabled={busy}
                      className="rounded-lg border border-line p-1.5 text-primary"
                      aria-label="حذف مشترک"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}