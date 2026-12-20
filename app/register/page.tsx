import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/AuthForms";

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect("/account");

  return (
    <AuthShell title="ساخت حساب جدید" description="در کمتر از یک دقیقه عضو خانواده PaperNest شوید.">
      <RegisterForm />
    </AuthShell>
  );
}
