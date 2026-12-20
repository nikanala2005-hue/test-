import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/content/ContentPage";

export const metadata: Metadata = {
  title: "سوالات متداول",
  description: "پاسخ پرسش‌های رایج درباره خرید، ارسال، پرداخت، بازگشت کالا و حساب کاربری در PaperNest.",
  alternates: { canonical: "/faq" },
};

const FAQS = [
  {
    q: "چطور می‌توانم سفارشم را پیگیری کنم؟",
    a: "پس از ثبت سفارش، شماره سفارش و کد رهگیری نمایش داده می‌شود. با مراجعه به صفحه پیگیری سفارش و وارد کردن شماره سفارش و شماره موبایل، وضعیت سفارش را می‌بینید. سفارش‌های حساب کاربری هم در بخش «سفارش‌های من» قابل مشاهده است.",
  },
  {
    q: "هزینه ارسال چقدر است؟",
    a: "ارسال با پست پیشتاز برای سفارش‌های بالای یک میلیون تومان رایگان است. برای سفارش‌های کمتر، هزینه ارسال ۴۵٬۰۰۰ تومان محاسبه می‌شود. ارسال با تیپاکس به صورت پس‌کرایه و تحویل حضوری در تهران بدون هزینه است.",
  },
  {
    q: "آیا امکان پرداخت آنلاین وجود دارد؟",
    a: "درگاه پرداخت آنلاین هنوز به فروشگاه متصل نشده است. در حال حاضر سفارش‌ها با روش «پرداخت هنگام تحویل / هماهنگی تلفنی» ثبت می‌شوند و وضعیت پرداخت آن‌ها «در انتظار» است. به محض فعال شدن درگاه، پرداخت آنلاین در دسترس قرار می‌گیرد.",
  },
  {
    q: "شرایط بازگشت کالا چیست؟",
    a: "تا ۷ روز پس از دریافت، در صورتی که کالا استفاده نشده و بسته‌بندی آن سالم باشد، می‌توانید درخواست بازگشت ثبت کنید. جزئیات کامل در صفحه شرایط بازگشت آمده است.",
  },
  {
    q: "آیا برای خرید باید عضو شوم؟",
    a: "خیر، خرید به عنوان مهمان هم امکان‌پذیر است. اما با ساخت حساب کاربری می‌توانید سفارش‌ها را پیگیری کنید، آدرس‌ها را ذخیره کنید و لیست علاقه‌مندی بسازید.",
  },
  {
    q: "کد تخفیف را کجا وارد کنم؟",
    a: "در صفحه سبد خرید یا مرحله تسویه حساب، کادر «کد تخفیف» را پر کنید و دکمه اعمال را بزنید. کد WELCOME10 برای خرید بالای ۳۰۰٬۰۰۰ تومان ۱۰٪ تخفیف می‌دهد.",
  },
];

export default function FaqPage() {
  return (
    <ContentPage
      breadcrumb="سوالات متداول"
      title="سوالات متداول"
      description="پاسخ کوتاه و روشن به پرسش‌هایی که بیشتر از ما می‌پرسند."
    >
      <div className="space-y-2.5">
        {FAQS.map((item) => (
          <details key={item.q} className="group rounded-2xl border border-line bg-white p-4 open:shadow-soft">
            <summary className="cursor-pointer list-none text-[13px] font-bold text-ink marker:hidden">
              <span className="flex items-center justify-between gap-2">
                {item.q}
                <span className="text-primary transition group-open:rotate-45">＋</span>
              </span>
            </summary>
            <p className="mt-2 text-[12.5px] leading-7 text-muted">{item.a}</p>
          </details>
        ))}
      </div>

      <p className="rounded-xl bg-cream px-3 py-2 text-[12px] text-muted">
        پاسخ سوال خود را پیدا نکردید؟{" "}
        <Link href="/contact" className="font-semibold text-primary hover:underline">
          با پشتیبانی تماس بگیرید
        </Link>
        .
      </p>
    </ContentPage>
  );
}
