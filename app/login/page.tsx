import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/AuthForms";

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/account");

  return (
    <AuthShell title="ورود به حساب کاربری" description="برای پیگیری سفارش‌ها و ذخیره علاقه‌مندی‌ها وارد شوید.">
      <LoginForm />
    </AuthShell>
  );
}
