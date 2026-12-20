import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { ProfileForms } from "@/components/account/ProfileForms";

export const metadata: Metadata = { title: "اطلاعات حساب", robots: { index: false } };

export default async function ProfilePage() {
  const user = await requireUser();

  return (
    <div>
      <h1 className="text-lg font-extrabold">اطلاعات حساب</h1>
      <p className="mt-1 text-xs text-muted">نام، شماره تماس و رمز عبور خود را به‌روزرسانی کنید.</p>
      <div className="mt-4">
        <ProfileForms name={user.name} email={user.email} phone={user.phone ?? ""} />
      </div>
    </div>
  );
}
