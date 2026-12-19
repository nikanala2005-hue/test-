import Link from 'next/link';

export const metadata = { title: 'بازیابی رمز عبور' };

export default function ForgotPasswordPage() {
  return (
    <div className="container-luxe flex justify-center py-20">
      <div className="w-full max-w-md border border-line p-7 text-center">
        <h1 className="text-[20px] font-semibold text-ink">بازیابی رمز عبور</h1>
        <p className="mt-4 text-[12.5px] leading-7 text-muted">
          بازیابی خودکار رمز عبور از طریق ایمیل در حال حاضر فعال نیست. برای بازنشانی رمز، با پشتیبانی ماجوری تماس
          بگیرید یا از طریق ایمیل درخواست خود را ارسال کنید؛ تیم پشتیبانی حداکثر تا یک روز کاری پاسخ می‌دهد.
        </p>
        <div className="mt-6 flex flex-col items-center gap-3">
          <a href="mailto:hello@majori.ir" className="btn-primary w-full">
            ارسال ایمیل به پشتیبانی
          </a>
          <Link href="/account/login" className="text-[12px] text-muted underline underline-offset-4 hover:text-ink">
            بازگشت به صفحه ورود
          </Link>
        </div>
      </div>
    </div>
  );
}
