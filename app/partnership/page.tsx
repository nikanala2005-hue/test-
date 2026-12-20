import type { Metadata } from "next";
import { ContentPage, Section } from "@/components/content/ContentPage";

export const metadata: Metadata = {
  title: "همکاری با ما",
  description: "همکاری با PaperNest برای تولیدکنندگان، تأمین‌کنندگان و فروشندگان لوازم تحریر.",
  alternates: { canonical: "/partnership" },
};

export default function PartnershipPage() {
  return (
    <ContentPage
      breadcrumb="همکاری با ما"
      title="همکاری با ما"
      description="اگر تولیدکننده یا تأمین‌کننده لوازم تحریر هستید، خوشحال می‌شویم با شما آشنا شویم."
    >
      <Section title="چه کسانی می‌توانند همکاری کنند؟">
        <p>
          تولیدکنندگان داخلی دفتر و لوازم تحریر، وارد‌کنندگان برندهای معتبر، هنرمندان و طراحانی که محصولات دست‌ساز
          می‌سازند، و فروشگاه‌هایی که می‌خواهند محصولاتشان در PaperNest عرضه شود.
        </p>
      </Section>
      <Section title="فرآیند همکاری">
        <p>
          ۱) معرفی محصولات و نمونه‌ها ۲) بررسی کیفیت و قیمت ۳) توافق بر شرایط عرضه و ارسال ۴) افزودن محصولات به فروشگاه و
          شروع فروش.
        </p>
      </Section>
      <Section title="ارتباط با تیم همکاری">
        <p>
          ایمیل:{" "}
          <a href="mailto:partners@papernest.ir" className="font-semibold text-primary hover:underline" dir="ltr">
            partners@papernest.ir
          </a>{" "}
          — لطفاً کاتالوگ محصولات و شرایط همکاری را در ایمیل ذکر کنید.
        </p>
      </Section>
    </ContentPage>
  );
}
