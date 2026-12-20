import { AuthShell } from "@/components/auth/AuthShell";
import { RecoverForm } from "@/components/auth/AuthForms";

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="بازیابی رمز عبور" description="رمز عبور جدید خود را تعیین کنید.">
      <RecoverForm />
    </AuthShell>
  );
}
