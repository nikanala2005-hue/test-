"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Link2, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { saveProductAction } from "@/lib/actions/admin";

export type ProductFormInitial = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  subtitle: string | null;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  badge: string | null;
  colors: string[];
  materials: string | null;
  dimensions: string | null;
  images: string[];
  specs: Record<string, string>;
  categoryId: string;
  brandId: string | null;
  isFeatured: boolean;
  isBestSeller: boolean;
  isActive: boolean;
};

type Option = { id: string; name: string };

export function ProductForm({
  initial,
  categories,
  brands,
}: {
  initial?: ProductFormInitial;
  categories: Option[];
  brands: Option[];
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveProductAction, null);
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (state?.success) {
      toast.success(state.success);
      router.refresh();
      if (!initial) router.push("/admin/products");
    }
  }, [state, router, initial]);

  async function handleUpload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("فقط فایل تصویری مجاز است.");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { url: string };
      setImages((prev) => [...prev, data.url]);
    } catch {
      toast.error("بارگذاری تصویر انجام نشد.");
    } finally {
      setUploading(false);
    }
  }

  function addUrl() {
    const url = urlInput.trim();
    if (!url) return;
    setImages((prev) => [...prev, url]);
    setUrlInput("");
  }

  return (
    <form action={formAction} className="space-y-4">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="mb-3 text-sm font-bold">{initial ? "ویرایش محصول" : "اطلاعات اصلی"}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="label">نام محصول</span>
            <input name="name" defaultValue={initial?.name} required className="input" />
          </label>
          <label className="block">
            <span className="label">نشانی (انگلیسی)</span>
            <input name="slug" defaultValue={initial?.slug} required dir="ltr" className="input" placeholder="kraft-notebook" />
          </label>
          <label className="block">
            <span className="label">کد کالا (SKU)</span>
            <input name="sku" defaultValue={initial?.sku} required dir="ltr" className="input" placeholder="PN-101" />
          </label>
          <label className="block">
            <span className="label">عنوان کوتاه</span>
            <input name="subtitle" defaultValue={initial?.subtitle ?? ""} className="input" />
          </label>
          <label className="block">
            <span className="label">قیمت (تومان)</span>
            <input name="price" type="number" defaultValue={initial?.price ?? ""} required dir="ltr" className="input" />
          </label>
          <label className="block">
            <span className="label">قیمت قبل از تخفیف</span>
            <input name="compareAtPrice" type="number" defaultValue={initial?.compareAtPrice ?? ""} dir="ltr" className="input" />
          </label>
          <label className="block">
            <span className="label">موجودی</span>
            <input name="stock" type="number" defaultValue={initial?.stock ?? 0} dir="ltr" className="input" />
          </label>
          <label className="block">
            <span className="label">برچسب (مثلاً «جدید»)</span>
            <input name="badge" defaultValue={initial?.badge ?? ""} className="input" />
          </label>
          <label className="block">
            <span className="label">دسته‌بندی</span>
            <select name="categoryId" defaultValue={initial?.categoryId ?? ""} required className="input">
              <option value="" disabled>
                انتخاب کنید
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="label">برند</span>
            <select name="brandId" defaultValue={initial?.brandId ?? ""} className="input">
              <option value="">بدون برند</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="mt-3 block">
          <span className="label">توضیحات</span>
          <textarea name="description" defaultValue={initial?.description} required rows={4} className="input" />
        </label>
      </div>

      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="mb-3 text-sm font-bold">ویژگی‌ها</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="label">رنگ‌ها (با کاما جدا کنید)</span>
            <input name="colors" defaultValue={initial?.colors.join("، ")} className="input" placeholder="سرمه‌ای، زرد" />
          </label>
          <label className="block">
            <span className="label">جنس</span>
            <input name="materials" defaultValue={initial?.materials ?? ""} className="input" />
          </label>
          <label className="block">
            <span className="label">ابعاد</span>
            <input name="dimensions" defaultValue={initial?.dimensions ?? ""} className="input" placeholder="۱۴×۲۱ سانتی‌متر" />
          </label>
          <label className="block sm:col-span-2">
            <span className="label">مشخصات (هر خط: کلید: مقدار)</span>
            <textarea
              name="specs"
              defaultValue={Object.entries(initial?.specs ?? {})
                .map(([k, v]) => `${k}: ${v}`)
                .join("\n")}
              rows={3}
              className="input"
              placeholder={"تعداد برگ: ۱۶۰\nکاغذ: کلاف"}
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-4">
        <p className="mb-3 text-sm font-bold">تصاویر</p>
        <div className="flex flex-wrap items-end gap-2">
          <label className="min-w-[220px] flex-1">
            <span className="label">نشانی تصویر</span>
            <input
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              dir="ltr"
              className="input"
              placeholder="/images/products/notebooks.jpg"
            />
          </label>
          <button type="button" onClick={addUrl} className="btn-outline px-4 py-2.5 text-xs">
            <Link2 size={14} /> افزودن نشانی
          </button>
          <label className="btn-ghost cursor-pointer px-4 py-2.5 text-xs">
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />} آپلود فایل
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(file);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        <input type="hidden" name="images" value={images.join("\n")} />

        {images.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {images.map((url, i) => (
              <div key={`${url}-${i}`} className="group relative h-20 w-20 overflow-hidden rounded-xl border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                  className="absolute left-1 top-1 rounded-lg bg-white/90 p-1 text-primary shadow-sm hover:bg-white"
                  aria-label="حذف تصویر"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-[11px] text-muted">تصویری اضافه نشده؛ در حالت ایجاد، تصویر پیش‌فرض استفاده می‌شود.</p>
        )}
      </div>

      <div className="rounded-2xl border border-line bg-white p-4">
        <div className="flex flex-wrap gap-4 text-[12px]">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" name="isActive" defaultChecked={initial?.isActive ?? true} className="accent-primary" />
            فعال
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" name="isFeatured" defaultChecked={initial?.isFeatured ?? false} className="accent-primary" />
            نمایش در صفحه اصلی
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" name="isBestSeller" defaultChecked={initial?.isBestSeller ?? false} className="accent-primary" />
            پرفروش
          </label>
        </div>

        {state?.error && <p className="mt-3 text-[11px] text-red-600">{state.error}</p>}

        <div className="mt-3 flex gap-2">
          <button type="submit" disabled={pending || uploading} className="btn-primary flex-1 py-2.5 text-xs">
            {pending ? <Loader2 size={14} className="animate-spin" /> : initial ? null : <Plus size={14} />} ذخیره محصول
          </button>
        </div>
      </div>
    </form>
  );
}