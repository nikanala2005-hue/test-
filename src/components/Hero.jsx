import Link from 'next/link';
import { SearchIcon, TruckIcon, ShieldIcon, HeadsetIcon, CheckIcon } from './Icons';

const TRUST = [
  { icon: TruckIcon, title: 'ارسال سریع', text: 'تحویل ۲۴ ساعته در تهران' },
  { icon: ShieldIcon, title: 'ضمانت اصالت', text: 'تضمین اورجینال بودن کالا' },
  { icon: CheckIcon, title: 'بازگشت ۷ روزه', text: 'بدون قید و شرط' },
  { icon: HeadsetIcon, title: 'پشتیبانی واقعی', text: 'هر روز ۹ تا ۲۱' },
];

export default function Hero({ categories = [] }) {
  return (
    <section className="shell mt-4 sm:mt-6">
      <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-l from-[#a80f1c] via-brand to-[#ef5561] sm:rounded-[32px]">
        <div className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-32 right-1/3 h-72 w-72 rounded-full bg-black/5" />

        <div className="relative grid items-center gap-6 p-5 sm:p-8 md:grid-cols-[1.15fr_1fr] lg:p-11">
          <div className="text-white">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-bold backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              کالکشن جدید پاییز با تخفیف تا ۴۰٪
            </span>
            <h1 className="mt-4 text-[26px] font-black leading-[1.45] sm:text-[34px] lg:text-[42px] lg:leading-[1.4]">
              انواع مدل‌های کیف و کفش در ایران
            </h1>
            <p className="mt-3 max-w-md text-xs leading-7 text-white/85 sm:text-sm">
              از کتانی‌های اسپرت و کفش‌های ورزشی تا کیف‌های چرم دست‌دوز؛ با تضمین اصالت کالا، ارسال سریع و امکان
              بازگشت هفت‌روزه خرید کنید.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/shop" className="btn bg-white px-6 text-brand hover:bg-white/90">
                مشاهده فروشگاه
              </Link>
              <Link href="/shop?sort=newest" className="btn border border-white/40 px-6 text-white hover:bg-white/10">
                جدیدترین مدل‌ها
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-[11px] text-white/80">
              <span>
                <strong className="block text-base font-black text-white">۱۲ هزار+</strong>
                مشتری راضی
              </span>
              <span>
                <strong className="block text-base font-black text-white">۴۵۰+</strong>
                مدل کفش و کیف
              </span>
              <span>
                <strong className="block text-base font-black text-white">۴٫۸ از ۵</strong>
                رضایت خریداران
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <img
              src="/images/hero-sneaker.jpg"
              alt="کتانی نایک قرمز"
              className="w-full object-cover"
              style={{
                maskImage: 'radial-gradient(circle at 50% 50%, #000 55%, transparent 76%)',
                WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 55%, transparent 76%)',
              }}
            />
          </div>
        </div>

        <div className="relative px-4 pb-5 sm:px-6 lg:px-8">
          <form
            action="/shop"
            className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-lift sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2 px-3 py-1 sm:w-52 sm:border-e sm:border-slate-100">
              <SearchIcon className="h-4 w-4 shrink-0 text-brand" />
              <select
                name="category"
                aria-label="دسته‌بندی"
                className="w-full cursor-pointer bg-transparent py-2 text-xs font-bold text-ink outline-none"
              >
                <option value="">همه دسته‌بندی‌ها</option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <input
              name="search"
              type="search"
              placeholder="چه چیزی می‌خواهید پیدا کنید؟"
              aria-label="جستجوی محصول"
              className="flex-1 bg-transparent px-3 py-2.5 text-sm text-ink outline-none placeholder:text-slate-400"
            />
            <button type="submit" className="btn-primary px-7">
              جستجو
            </button>
          </form>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TRUST.map((item) => (
          <div key={item.title} className="card flex items-center gap-3 p-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <item.icon className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-xs font-extrabold text-ink">{item.title}</p>
              <p className="mt-0.5 text-[10px] text-muted">{item.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
