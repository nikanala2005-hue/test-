import { Logo } from "@/components/layout/Logo";
import { Sparkles } from "lucide-react";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page py-8">
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-[28px] border border-line md:grid-cols-2">
        <div className="relative hidden flex-col justify-between bg-gradient-to-br from-primary via-primary-soft to-pink p-8 text-white md:flex">
          <div className="pointer-events-none absolute -left-10 top-20 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
          <div>
            <Logo light />
            <h2 className="mt-10 text-xl font-extrabold leading-9">
              لوازم تحریر کوچک،
              <br />
              ایده‌های بزرگ!
            </h2>
            <p className="mt-3 text-[13px] leading-7 text-white/80">
              با حساب PaperNest سفارش‌ها را پیگیری کنید، لیست علاقه‌مندی بسازید و از تخفیف‌های ویژه باخبر شوید.
            </p>
          </div>
          <ul className="space-y-2 text-[12px] text-white/85">
            {["پیگیری آسان سفارش‌ها", "ذخیره علاقه‌مندی‌ها", "پیشنهادهای اختصاصی اعضا"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Sparkles size={14} className="text-yellow" /> {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-6 md:p-8">
          <h1 className="text-lg font-extrabold text-ink">{title}</h1>
          <p className="mt-1 text-[12px] leading-6 text-muted">{description}</p>
          <div className="mt-5">{children}</div>
        </div>
      </div>
    </div>
  );
}
