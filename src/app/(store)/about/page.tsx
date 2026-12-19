import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Clock, Leaf, Mail, MapPin, Phone, Scissors, ShieldCheck, Sparkles } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Header';
import { SITE } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'درباره ماجوری',
  description:
    'داستان ماجوری؛ از یک کارگاه کوچک چرم در تهران تا برندی که در بیش از ۴۰ مرحله دستی، کیف و کفش چرم ماندگار می‌سازد.',
};

const VALUES = [
  {
    icon: Scissors,
    title: 'دوخت دستی',
    text: 'هر قطعه در بیش از ۴۰ مرحله و با دست دوخته می‌شود؛ نه با شتاب خط تولید.',
  },
  {
    icon: Leaf,
    title: 'چرم طبیعی',
    text: 'فقط چرم دباغی‌شده گیاهی را به کار می‌بریم که با گذر زمان زیباتر می‌شود.',
  },
  {
    icon: ShieldCheck,
    title: 'گارانتی دوخت',
    text: 'دوخت و یراق هر محصول ماجوری تا دو سال تضمین و در صورت نیاز ترمیم می‌شود.',
  },
  {
    icon: Sparkles,
    title: 'طراحی ماندگار',
    text: 'فرم‌های مینیمال و بی‌زمان؛ مد گذرا نمی‌سازیم، همراه سال‌های شما می‌سازیم.',
  },
];

const STATS = [
  { value: '۴۰+', label: 'مرحله ساخت' },
  { value: '۲۵', label: 'سال تجربه' },
  { value: '۹۸٪', label: 'رضایت مشتری' },
  { value: '۱۲٬۰۰۰', label: 'مشتری همراه' },
];

export default function AboutPage() {
  return (
    <div>
      <div className="container-luxe border-b border-line py-5">
        <Breadcrumbs items={[{ label: 'درباره ما' }]} />
      </div>

      <section className="container-luxe pt-8">
        <div className="relative overflow-hidden bg-cream-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/editorial/story.jpg"
            alt="کارگاه چرم ماجوری"
            className="h-[420px] w-full object-cover sm:h-[520px] lg:h-[600px]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/30 to-ink-900/10" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 lg:p-14">
            <p className="text-[10.5px] tracking-[0.32em] text-cream-200/80">EST. ۱۳۷۸ — TEHRAN</p>
            <h1 className="mt-4 max-w-3xl text-[23px] font-semibold leading-[1.6] text-cream-100 sm:text-[32px] lg:text-[40px]">
              الهام‌بخش ایرانی‌ها، چه زن و چه مرد، برای ساختن مد و سبک زندگی
            </h1>
            <p className="mt-4 max-w-xl text-[12.5px] leading-8 text-cream-200/85">
              ماجوری با یک چرخ خیاطی و یک میز برش در کارگاهی کوچک آغاز شد؛ با این باور که چرم خوب، سال‌ها همراه
              آدم می‌ماند.
            </p>
          </div>
        </div>
      </section>

      <section className="container-luxe pt-16 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">داستان ما</p>
          <h2 className="mt-3 text-[22px] font-semibold leading-[1.6] text-ink sm:text-[29px]">
            از کارگاه کوچک چرم تا بوتیک ماجوری
          </h2>
          <p className="mt-5 text-[13px] leading-8 text-muted">
            سال ۱۳۷۸، سه نسل چرم‌کار در یک کارگاه کوچک در تهران شروع کردند به دوخت کیف و کفش؛ نه برای پر کردن
            ویترین، بلکه برای ساختن چیزی که بعد از سال‌ها همچنان قابل استفاده باشد. همان باور، امروز هم مسیر ما را
            مشخص می‌کند: کیفیت پیش از سرعت، دوام پیش از تنوع.
          </p>
        </div>
      </section>

      <section className="container-luxe pt-16 sm:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="overflow-hidden bg-cream-100">
            <div className="aspect-[4/5] w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/editorial/detail-3.jpg"
                alt="جزئیات دوخت دستی کیف چرم"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1400ms] ease-luxe hover:scale-105"
              />
            </div>
          </div>
          <div>
            <p className="eyebrow">هنر دست</p>
            <h2 className="mt-3 text-[21px] font-semibold leading-[1.6] text-ink sm:text-[28px]">
              هر دوخت، بیش از ۴۰ مرحله دقت
            </h2>
            <div className="mt-5 space-y-4 text-[13px] leading-8 text-muted">
              <p>
                از انتخاب پوست و برش قالب تا سوراخ‌کاری، دوخت لبه‌ها، پرداخت و کنترل نهایی؛ هر کیف و کفش ماجوری از
                بیش از ۴۰ مرحله دستی می‌گذرد. هیچ مرحله‌ای برای صرفه‌جویی در زمان حذف نمی‌شود.
              </p>
              <p>
                استادکاران ما به‌طور میانگین بیش از دو دهه تجربه دارند. لبه‌های چرم را با دست صیقل می‌دهند و دوخت
                زین‌سازی را با نخ موم‌اندود انجام می‌دهند تا در سال‌های استفاده، باز نشود.
              </p>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-4 border-t border-line pt-6">
              <div>
                <p className="text-[12px] font-medium text-ink">کنترل کیفیت یک‌به‌یک</p>
                <p className="mt-1 text-[11px] leading-6 text-muted">هر قطعه پیش از بسته‌بندی، دستی بررسی می‌شود.</p>
              </div>
              <div>
                <p className="text-[12px] font-medium text-ink">ترمیم و نگهداری</p>
                <p className="mt-1 text-[11px] leading-6 text-muted">خدمات ترمیم دوخت و یراق در بوتیک ماجوری.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-luxe pt-16 sm:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="order-2 lg:order-1">
            <p className="eyebrow">مواد اولیه</p>
            <h2 className="mt-3 text-[21px] font-semibold leading-[1.6] text-ink sm:text-[28px]">
              چرمی که با گذر زمان زیباتر می‌شود
            </h2>
            <div className="mt-5 space-y-4 text-[13px] leading-8 text-muted">
              <p>
                چرم گاوی دباغی‌شده گیاهی، آستر پارچه‌ای نخی و یراق برنجی نیکل‌اندود؛ سه عنصر ساده که کیفیت نهایی را
                می‌سازند. از چرم‌های رنگ‌شده صنعتی و ورقه‌ای استفاده نمی‌کنیم.
              </p>
              <p>
                پوست را از دباغی‌های داخلی تأمین می‌کنیم و پیش از برش، هر تکه را از نظر ضخامت، کشش و یکدستی رنگ
                بررسی می‌کنیم. نتیجه، چرمی است که پس از سال‌ها استفاده، پرداخت طبیعی و گرم‌تری پیدا می‌کند.
              </p>
            </div>
            <ul className="mt-7 space-y-3 border-t border-line pt-6">
              {['چرم طبیعی دباغی گیاهی', 'آستر نخی با دوخت تقویتی', 'یراق برنجی با آبکاری مقاوم'].map((item) => (
                <li key={item} className="flex items-center gap-3 text-[12.5px] text-ink">
                  <span aria-hidden className="h-px w-4 bg-ink/40" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="order-1 overflow-hidden bg-cream-100 lg:order-2">
            <div className="aspect-[4/5] w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/editorial/detail-1.jpg"
                alt="بافت چرم طبیعی به‌کاررفته در محصولات ماجوری"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[1400ms] ease-luxe hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="container-luxe pt-20">
        <div className="border-t border-line pt-12">
          <p className="eyebrow">ارزش‌های ما</p>
          <h2 className="mt-3 text-[21px] font-semibold text-ink sm:text-[28px]">چهار چیزی که کنار نمی‌گذاریم</h2>
          <div className="mt-9 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => (
              <div key={value.title} className="bg-white p-7">
                <value.icon size={22} strokeWidth={1.3} className="text-ink-700" />
                <h3 className="mt-5 text-[13.5px] font-medium text-ink">{value.title}</h3>
                <p className="mt-2 text-[11.5px] leading-7 text-muted">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-luxe pt-20">
        <div className="grid grid-cols-2 gap-y-8 border-y border-line py-10 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-[26px] font-semibold leading-none text-ink sm:text-[34px]">{stat.value}</p>
              <p className="mt-3 text-[11px] text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-luxe pt-16">
        <div className="grid gap-8 bg-cream-50 px-6 py-10 sm:px-10 lg:grid-cols-3">
          <div>
            <p className="eyebrow">ارتباط با ما</p>
            <h2 className="mt-3 text-[18px] font-semibold text-ink">سوالی دارید؟ کنار شما هستیم</h2>
          </div>
          <ul className="space-y-4 text-[12px] leading-6 text-muted">
            <li className="flex items-start gap-3">
              <Phone size={15} strokeWidth={1.4} className="mt-0.5 shrink-0 text-ink-700" />
              <a href={`tel:${SITE.phoneRaw}`} dir="ltr" className="hover:text-ink">
                {SITE.phone}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Mail size={15} strokeWidth={1.4} className="mt-0.5 shrink-0 text-ink-700" />
              <a href={`mailto:${SITE.email}`} dir="ltr" className="hover:text-ink">
                {SITE.email}
              </a>
            </li>
          </ul>
          <ul className="space-y-4 text-[12px] leading-6 text-muted">
            <li className="flex items-start gap-3">
              <MapPin size={15} strokeWidth={1.4} className="mt-0.5 shrink-0 text-ink-700" />
              <span>{SITE.address}</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock size={15} strokeWidth={1.4} className="mt-0.5 shrink-0 text-ink-700" />
              <span>{SITE.hours}</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="container-luxe py-16 sm:py-20">
        <div className="bg-ink-900 px-6 py-14 text-center sm:px-12 sm:py-16">
          <p className="text-[10.5px] tracking-[0.32em] text-cream-300/70">MAJORI</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-[22px] font-semibold leading-[1.6] text-cream-100 sm:text-[29px]">
            کالکشن تازه را ببینید و قطعه‌ای بسازید که سال‌ها همراه شما بماند
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[12.5px] leading-7 text-cream-300/75">
            کیف‌های دستی، کفش‌های چرم و اکسسوری‌های دست‌دوز؛ همه ساخته‌شده در کارگاه ماجوری.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/shop" className="btn-cream group">
              مشاهده فروشگاه
              <ArrowLeft size={15} className="transition-transform duration-300 group-hover:-translate-x-1" />
            </Link>
            <Link
              href="/collections"
              className="btn border-cream-100/30 bg-transparent px-7 py-3.5 text-cream-100 hover:border-cream-100 hover:bg-cream-100/10"
            >
              کالکشن‌ها
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
