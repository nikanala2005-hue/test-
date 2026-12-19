import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function BrandStory() {
  return (
    <section className="bg-white">
      <div className="container-luxe grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="grid grid-cols-2 gap-4">
          <div className="aspect-[3/4] overflow-hidden bg-cream-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/editorial/story.jpg"
              alt="بوتیک چرم ماجوری"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1400ms] ease-luxe hover:scale-105"
            />
          </div>
          <div className="mt-10 aspect-[3/4] overflow-hidden bg-cream-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/editorial/detail-3.jpg"
              alt="جزئیات دوخت چرم دست‌دوز"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1400ms] ease-luxe hover:scale-105"
            />
          </div>
        </div>

        <div className="lg:pr-6">
          <p className="eyebrow">داستان ماجوری</p>
          <h2 className="mt-4 text-[24px] font-semibold leading-[1.55] text-ink sm:text-[32px]">
            الهام‌بخش ایرانی‌ها، چه زن و چه مرد، برای ساختن مد و سبک زندگی
          </h2>
          <div className="mt-6 space-y-4 text-[13px] leading-8 text-muted">
            <p>
              ماجوری از یک کارگاه کوچک چرم در تهران آغاز شد؛ جایی که سه نسل در آن به دوخت دستی کیف و کفش پرداختند.
              باور ما ساده است: محصولی که با دقت ساخته شود، سال‌ها همراه شما می‌ماند.
            </p>
            <p>
              چرم طبیعی، رنگ‌های گرم و فرم‌های مینیمال؛ هر قطعه ماجوری در بیش از ۴۰ مرحله دست‌ساز شکل می‌گیرد و
              پیش از ارسال، یک‌به‌یک بررسی می‌شود. طراحی ماندگار، نه مد گذرا.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-4 border-y border-line py-6">
            <div>
              <p className="text-[22px] font-semibold text-ink">۴۰+</p>
              <p className="mt-1 text-[11px] text-muted">مرحله ساخت دستی</p>
            </div>
            <div>
              <p className="text-[22px] font-semibold text-ink">۲۵</p>
              <p className="mt-1 text-[11px] text-muted">سال تجربه چرم</p>
            </div>
            <div>
              <p className="text-[22px] font-semibold text-ink">۹۸٪</p>
              <p className="mt-1 text-[11px] text-muted">رضایت مشتریان</p>
            </div>
          </div>
          <Link href="/about" className="btn-outline group mt-8">
            بیشتر درباره ما
            <ArrowLeft size={15} className="transition-transform duration-300 group-hover:-translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
