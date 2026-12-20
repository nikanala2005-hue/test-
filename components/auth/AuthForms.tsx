"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, Loader2 } from "lucide-react";
import { loginAction, recoverPasswordAction, registerAction } from "@/lib/actions/auth";
import type { AuthState } from "@/lib/actions/auth";

function Alert({ state }: { state: AuthState }) {
  if (!state) return null;
  if (state.error) {
    return (
      <p className="flex items-start gap-1.5 rounded-xl bg-pink-soft px-3 py-2 text-[12px] text-primary">
        <AlertCircle size={14} className="mt-0.5 shrink-0" /> {state.error}
      </p>
    );
  }
  if (state.success) {
    return <p className="rounded-xl bg-turquoise-soft/70 px-3 py-2 text-[12px] font-semibold text-navy">✓ {state.success}</p>;
  }
  return null;
}

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, null);

  return (
    <form action={formAction} className="space-y-3">
      <Alert state={state} />
      <label className="block">
        <span className="label">ایمیل</span>
        <input name="email" type="email" required dir="ltr" className="input" placeholder="you@example.com" />
      </label>
      <label className="block">
        <span className="label">رمز عبور</span>
        <input name="password" type="password" required dir="ltr" className="input" placeholder="••••••••" />
      </label>
      <div className="flex items-center justify-between text-[11px]">
        <Link href="/forgot-password" className="text-primary hover:underline">
          رمز عبور را فراموش کرده‌اید؟
        </Link>
        <Link href="/register" className="text-muted hover:text-primary">
          ساخت حساب جدید
        </Link>
      </div>
      <button type="submit" disabled={pending} className="btn-primary w-full py-3 text-sm">
        {pending && <Loader2 size={16} className="animate-spin" />}
        ورود به حساب
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, null);

  return (
    <form action={formAction} className="space-y-3">
      <Alert state={state} />
      <label className="block">
        <span className="label">نام و نام خانوادگی</span>
        <input name="name" required className="input" placeholder="سارا محمدی" />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label">ایمیل</span>
          <input name="email" type="email" required dir="ltr" className="input" placeholder="you@example.com" />
        </label>
        <label className="block">
          <span className="label">شماره موبایل</span>
          <input name="phone" required dir="ltr" inputMode="numeric" className="input" placeholder="09121234567" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label">رمز عبور</span>
          <input name="password" type="password" required dir="ltr" className="input" placeholder="حداقل ۸ کاراکتر" />
        </label>
        <label className="block">
          <span className="label">تکرار رمز عبور</span>
          <input name="confirm" type="password" required dir="ltr" className="input" placeholder="تکرار رمز عبور" />
        </label>
      </div>
      <button type="submit" disabled={pending} className="btn-primary w-full py-3 text-sm">
        {pending && <Loader2 size={16} className="animate-spin" />}
        ساخت حساب کاربری
      </button>
      <p className="text-center text-[11px] text-muted">
        حساب دارید؟{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          وارد شوید
        </Link>
      </p>
    </form>
  );
}

export function RecoverForm() {
  const [state, formAction, pending] = useActionState(recoverPasswordAction, null);

  return (
    <form action={formAction} className="space-y-3">
      <Alert state={state} />
      <p className="rounded-xl bg-cream px-3 py-2 text-[11px] leading-6 text-muted">
        برای بازنشانی رمز، ایمیل و شماره موبایل ثبت‌شده در حساب خود را وارد کنید. ارسال ایمیل بازیابی در این فروشگاه
        فعال نیست، بنابراین هویت شما با این دو مورد بررسی می‌شود.
      </p>
      <label className="block">
        <span className="label">ایمیل حساب</span>
        <input name="email" type="email" required dir="ltr" className="input" placeholder="you@example.com" />
      </label>
      <label className="block">
        <span className="label">شماره موبایل ثبت‌شده</span>
        <input name="phone" required dir="ltr" inputMode="numeric" className="input" placeholder="09121234567" />
      </label>
      <label className="block">
        <span className="label">رمز عبور جدید</span>
        <input name="password" type="password" required dir="ltr" className="input" placeholder="حداقل ۸ کاراکتر" />
      </label>
      <button type="submit" disabled={pending} className="btn-primary w-full py-3 text-sm">
        {pending && <Loader2 size={16} className="animate-spin" />}
        بازنشانی رمز عبور
      </button>
      <p className="text-center text-[11px] text-muted">
        <Link href="/login" className="font-semibold text-primary hover:underline">
          بازگشت به صفحه ورود
        </Link>
      </p>
    </form>
  );
}
