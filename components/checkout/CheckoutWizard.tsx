"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Check, CreditCard, Loader2, MapPin, Package, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import { placeOrderAction } from "@/lib/actions/checkout";
import { useCart } from "@/components/cart/CartProvider";
import { formatToman, priceLabel, toFaDigits } from "@/lib/format";
import type { CartLine } from "@/lib/types";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: 1, title: "اطلاعات مشتری", icon: User },
  { id: 2, title: "آدرس ارسال", icon: MapPin },
  { id: 3, title: "روش ارسال", icon: Package },
  { id: 4, title: "روش پرداخت", icon: CreditCard },
  { id: 5, title: "تأیید سفارش", icon: Check },
];

type Fields = {
  name: string;
  email: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  address: string;
  note: string;
  shippingMethod: "post" | "tipax" | "pickup";
  paymentMethod: "online" | "cod";
};

export function CheckoutWizard({
  items,
  subtotal,
  discount,
  couponCode,
  shippingMethods,
  provinces,
  prefill,
}: {
  items: CartLine[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  shippingMethods: { id: "post" | "tipax" | "pickup"; label: string; description: string; cost: number; freeOver: number }[];
  provinces: string[];
  prefill: { name: string; email: string; phone: string };
}) {
  const [step, setStep] = useState(1);
  const [fields, setFields] = useState<Fields>({
    name: prefill.name,
    email: prefill.email,
    phone: prefill.phone,
    province: "تهران",
    city: "",
    postalCode: "",
    address: "",
    note: "",
    shippingMethod: "post",
    paymentMethod: "cod",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const { setCart } = useCart();

  const set = (key: keyof Fields, value: string) => {
    setFields((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const shippingCost = (() => {
    const method = shippingMethods.find((m) => m.id === fields.shippingMethod)!;
    if (method.id === "post") return subtotal >= method.freeOver ? 0 : method.cost;
    return 0;
  })();

  const total = Math.max(0, subtotal + shippingCost - discount);

  const validate = (current: number) => {
    const next: Record<string, string> = {};
    if (current === 1) {
      if (fields.name.trim().length < 3) next.name = "نام و نام خانوادگی را کامل وارد کنید.";
      if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) next.email = "ایمیل معتبر نیست.";
      if (!/^09\d{9}$/.test(fields.phone)) next.phone = "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.";
    }
    if (current === 2) {
      if (!fields.province) next.province = "استان را انتخاب کنید.";
      if (fields.city.trim().length < 2) next.city = "شهر را وارد کنید.";
      if (!/^\d{10}$/.test(fields.postalCode)) next.postalCode = "کد پستی باید ۱۰ رقم باشد.";
      if (fields.address.trim().length < 10) next.address = "آدرس کامل پستی را وارد کنید.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const goNext = () => {
    if (!validate(step)) return;
    setStep((s) => Math.min(5, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = () => {
    startTransition(async () => {
      const res = await placeOrderAction(fields as unknown as Record<string, string>);
      if (res.ok) {
        toast.success("سفارش شما ثبت شد.");
        setCart({ id: null, items: [], count: 0, subtotal: 0, savings: 0 });
        router.push(`/checkout/success/${res.orderNumber}`);
      } else {
        if (res.fields) setErrors(res.fields);
        toast.error(res.error);
      }
    });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <ol className="no-scrollbar mb-5 flex gap-1.5 overflow-x-auto rounded-2xl border border-line p-2">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const done = step > s.id;
            const active = step === s.id;
            return (
              <li
                key={s.id}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-semibold transition",
                  active && "bg-primary text-white",
                  done && "bg-turquoise-soft/60 text-navy",
                  !active && !done && "text-muted",
                )}
              >
                {done ? <Check size={13} /> : <Icon size={13} />}
                {s.title}
              </li>
            );
          })}
        </ol>

        <div className="rounded-2xl border border-line p-4 md:p-5">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold">اطلاعات مشتری</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="نام و نام خانوادگی" error={errors.name}>
                  <input className="input" name="name" autoComplete="name" value={fields.name} onChange={(e) => set("name", e.target.value)} placeholder="مثلاً سارا محمدی" />
                </Field>
                <Field label="شماره موبایل" error={errors.phone}>
                  <input
                    className="input"
                    name="phone"
                    autoComplete="tel"
                    value={fields.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    placeholder="09121234567"
                    dir="ltr"
                    inputMode="numeric"
                  />
                </Field>
                <Field label="ایمیل (اختیاری)" error={errors.email}>
                  <input className="input" name="email" autoComplete="email" value={fields.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" dir="ltr" />
                </Field>
              </div>
              <p className="text-[11px] text-muted">شماره موبایل برای پیگیری سفارش و هماهنگی ارسال استفاده می‌شود.</p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold">آدرس تحویل</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="استان" error={errors.province}>
                  <select className="input" value={fields.province} onChange={(e) => set("province", e.target.value)}>
                    {provinces.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="شهر" error={errors.city}>
                  <input className="input" name="city" autoComplete="address-level2" value={fields.city} onChange={(e) => set("city", e.target.value)} placeholder="مثلاً تهران" />
                </Field>
                <Field label="کد پستی (۱۰ رقم)" error={errors.postalCode}>
                  <input
                    className="input"
                    name="postalCode"
                    autoComplete="postal-code"
                    value={fields.postalCode}
                    onChange={(e) => set("postalCode", e.target.value)}
                    placeholder="1969764511"
                    dir="ltr"
                    inputMode="numeric"
                  />
                </Field>
              </div>
              <Field label="آدرس کامل" error={errors.address}>
                <textarea
                  className="input resize-none"
                  name="address"
                  autoComplete="street-address"
                  rows={3}
                  value={fields.address}
                  onChange={(e) => set("address", e.target.value)}
                  placeholder="خیابان، کوچه، پلاک، واحد"
                />
              </Field>
              <Field label="توضیحات سفارش (اختیاری)" error={errors.note}>
                <input className="input" value={fields.note} onChange={(e) => set("note", e.target.value)} placeholder="مثلاً بعد از ساعت ۱۷ تماس بگیرید" />
              </Field>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold">روش ارسال</h2>
              {shippingMethods.map((m) => {
                const cost = m.id === "post" ? (subtotal >= m.freeOver ? 0 : m.cost) : 0;
                return (
                  <label
                    key={m.id}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition",
                      fields.shippingMethod === m.id ? "border-primary bg-primary-tint/50" : "border-line hover:border-primary/30",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="shipping"
                        checked={fields.shippingMethod === m.id}
                        onChange={() => set("shippingMethod", m.id)}
                        className="accent-primary"
                      />
                      <span>
                        <span className="block text-[13px] font-semibold">{m.label}</span>
                        <span className="block text-[11px] text-muted">{m.description}</span>
                      </span>
                    </span>
                    <span className="text-[12px] font-bold text-primary">
                      {m.id === "tipax" ? "پس‌کرایه" : cost === 0 ? "رایگان" : priceLabel(cost)}
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold">روش پرداخت</h2>
              <label
                className={cn(
                  "flex cursor-not-allowed items-center justify-between gap-3 rounded-xl border border-line bg-cream/50 p-3 opacity-70",
                )}
              >
                <span className="flex items-center gap-2.5">
                  <input type="radio" disabled className="accent-primary" />
                  <span>
                    <span className="block text-[13px] font-semibold">پرداخت آنلاین (درگاه بانکی)</span>
                    <span className="block text-[11px] text-muted">اتصال درگاه پرداخت در حال راه‌اندازی است</span>
                  </span>
                </span>
                <span className="chip bg-white text-[10px] text-muted">به‌زودی</span>
              </label>

              <label
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition",
                  fields.paymentMethod === "cod" ? "border-primary bg-primary-tint/50" : "border-line hover:border-primary/30",
                )}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="payment"
                    checked={fields.paymentMethod === "cod"}
                    onChange={() => set("paymentMethod", "cod")}
                    className="accent-primary"
                  />
                  <span>
                    <span className="block text-[13px] font-semibold">پرداخت هنگام تحویل / هماهنگی تلفنی</span>
                    <span className="block text-[11px] text-muted">سفارش ثبت می‌شود و کارشناسان ما برای هماهنگی تماس می‌گیرند</span>
                  </span>
                </span>
              </label>

              <p className="flex items-start gap-1.5 rounded-xl bg-yellow/20 p-3 text-[11px] leading-6 text-navy">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                درگاه پرداخت آنلاین هنوز به فروشگاه متصل نشده است؛ پرداخت آنلاین فعال نیست و هیچ پرداخت موفقی شبیه‌سازی نمی‌شود.
              </p>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold">بازبینی نهایی</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <SummaryRow label="نام" value={fields.name} />
                <SummaryRow label="موبایل" value={fields.phone} />
                <SummaryRow label="استان / شهر" value={`${fields.province} / ${fields.city}`} />
                <SummaryRow label="کد پستی" value={fields.postalCode} />
                <SummaryRow label="آدرس" value={fields.address} />
                <SummaryRow
                  label="روش ارسال"
                  value={shippingMethods.find((m) => m.id === fields.shippingMethod)?.label ?? ""}
                />
                <SummaryRow label="روش پرداخت" value="پرداخت هنگام تحویل / هماهنگی تلفنی" />
                {fields.note && <SummaryRow label="توضیحات" value={fields.note} />}
              </div>

              <div className="rounded-xl bg-cream/60 p-3 text-[11px] leading-6 text-muted">
                با ثبت سفارش، قوانین و مقررات فروشگاه PaperNest را می‌پذیرید. شماره سفارش و کد رهگیری پس از ثبت نمایش
                داده می‌شود.
              </div>

              <button onClick={submit} disabled={pending} className="btn-primary w-full py-3 text-sm">
                {pending ? <Loader2 size={17} className="animate-spin" /> : <ShieldCheck size={17} />}
                ثبت نهایی سفارش
              </button>
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4">
            <button
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="btn-ghost px-4 py-2 text-xs disabled:opacity-40"
            >
              مرحله قبل
            </button>
            {step < 5 && (
              <button onClick={goNext} className="btn-primary px-6 py-2.5 text-xs">
                ادامه <ArrowLeft size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      <aside className="h-fit rounded-2xl border border-line p-4 lg:sticky lg:top-[150px]">
        <h2 className="mb-3 text-sm font-bold">سفارش شما ({toFaDigits(items.reduce((s, i) => s + i.quantity, 0))} کالا)</h2>
        <ul className="mb-3 max-h-[220px] space-y-2 overflow-y-auto">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-2">
              <img src={i.image} alt={i.name} width={40} height={40} className="h-10 w-10 rounded-lg object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11px] font-medium">{i.name}</span>
                <span className="block text-[10px] text-muted">
                  {toFaDigits(i.quantity)} × {formatToman(i.unitPrice)}
                </span>
              </span>
              <span className="text-[11px] font-bold text-primary">{formatToman(i.lineTotal)}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-1.5 border-t border-line pt-3 text-[12px]">
          <div className="flex justify-between">
            <span className="text-muted">جمع کالاها</span>
            <span className="font-semibold">{priceLabel(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">ارسال</span>
            <span className="font-semibold">{shippingCost === 0 ? "رایگان" : priceLabel(shippingCost)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-primary">
              <span>تخفیف {couponCode ? `(${couponCode})` : ""}</span>
              <span>{formatToman(discount)} تومان</span>
            </div>
          )}
          <div className="flex justify-between border-t border-line pt-2 text-sm">
            <span className="font-bold">قابل پرداخت</span>
            <span className="font-extrabold text-primary">{priceLabel(total)}</span>
          </div>
        </div>

        <Link href="/cart" className="mt-3 block text-center text-[11px] text-muted underline hover:text-primary">
          ویرایش سبد خرید
        </Link>
      </aside>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[11px] text-red-600">{error}</span>}
    </label>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-cream/60 px-3 py-2">
      <p className="text-[10px] text-muted">{label}</p>
      <p className="mt-0.5 text-[12px] font-medium text-ink">{value}</p>
    </div>
  );
}
