"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { changePasswordAction, updateProfileAction } from "@/lib/actions/auth";

export function ProfileForms({ name, email, phone }: { name: string; email: string; phone: string }) {
  const [profileState, profileAction, profilePending] = useActionState(updateProfileAction, null);
  const [passwordState, passwordAction, passwordPending] = useActionState(changePasswordAction, null);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form action={profileAction} className="space-y-3 rounded-2xl border border-line p-4">
        <p className="text-sm font-bold">اطلاعات حساب</p>
        <label className="block">
          <span className="label">نام و نام خانوادگی</span>
          <input name="name" defaultValue={name} required className="input" />
        </label>
        <label className="block">
          <span className="label">ایمیل</span>
          <input value={email} disabled dir="ltr" className="input bg-cream/60" />
        </label>
        <label className="block">
          <span className="label">شماره موبایل</span>
          <input name="phone" defaultValue={phone} dir="ltr" className="input" placeholder="09121234567" />
        </label>
        {profileState?.error && <p className="text-[11px] text-red-600">{profileState.error}</p>}
        {profileState?.success && <p className="text-[11px] font-semibold text-turquoise">{profileState.success}</p>}
        <button type="submit" disabled={profilePending} className="btn-primary w-full py-2.5 text-xs">
          {profilePending && <Loader2 size={14} className="animate-spin" />} ذخیره تغییرات
        </button>
      </form>

      <form action={passwordAction} className="space-y-3 rounded-2xl border border-line p-4">
        <p className="text-sm font-bold">تغییر رمز عبور</p>
        <label className="block">
          <span className="label">رمز عبور فعلی</span>
          <input name="current" type="password" required dir="ltr" className="input" />
        </label>
        <label className="block">
          <span className="label">رمز عبور جدید</span>
          <input name="next" type="password" required dir="ltr" className="input" placeholder="حداقل ۸ کاراکتر" />
        </label>
        {passwordState?.error && <p className="text-[11px] text-red-600">{passwordState.error}</p>}
        {passwordState?.success && <p className="text-[11px] font-semibold text-turquoise">{passwordState.success}</p>}
        <button type="submit" disabled={passwordPending} className="btn-outline w-full py-2.5 text-xs">
          {passwordPending && <Loader2 size={14} className="animate-spin" />} تغییر رمز عبور
        </button>
      </form>
    </div>
  );
}
