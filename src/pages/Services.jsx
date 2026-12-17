import { Link } from 'react-router-dom'
import PageMeta from '../components/PageMeta'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import Button from '../components/Button'
import ProcessSection from '../components/home/ProcessSection'
import { services } from '../data/content'
import { ArrowRight } from '../components/Icons'

const img = (id, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

const serviceImages = {
  architecture: img('1600585154340-be6161a56a0c'),
  'residential-construction': img('1613490493576-7fde63acd811'),
  'commercial-builds': img('1486406146926-c627a92ad1ab'),
  'interior-design': img('1600566753086-00f18fb6b3ea'),
  'project-management': img('1479839672679-a46483c0e7c8'),
}

export default function Services() {
  return (
    <>
      <PageMeta
        title="خدمات — آرکووا | معماری و ساخت‌وساز"
        description="معماری، ساخت‌وساز مسکونی، پروژه‌های تجاری، طراحی داخلی و مدیریت پروژه — تخصصی یکپارچه از مفهوم تا تکمیل."
      />

      <PageHero
        label="خدمات ما"
        title={
          <>
            خدماتی یکپارچه،
            <br />
            از آغاز تا پایان.
          </>
        }
        description="تخصصی سرتاسری در همه مراحل طراحی و اجرا، ارائه‌شده توسط یک تیم پاسخگو."
        image={img('1511818966892-d7d671e672a2', 2200)}
      />

      <section className="bg-ivory py-16 lg:py-20">
        <div className="shell grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-3">
            <p className="label text-gold-muted">کاری که می‌کنیم</p>
          </Reveal>
          <Reveal className="lg:col-span-9" delay={90}>
            <p className="max-w-3xl font-display text-[clamp(1.5rem,2.4vw,2.1rem)] font-medium leading-[1.5] text-ink">
              پنج حوزه‌ی تخصص، یک استاندارد. چه بازآفرینی یک اتاق در کار باشد و چه اجرای کامل یک
              ساختمان از زمینی خالی، همان معماران و سازندگان تا پایان کار پاسخگو می‌مانند.
            </p>
          </Reveal>
        </div>
      </section>

      {services.map((service, index) => {
        const dark = index % 2 === 1
        return (
          <section
            key={service.slug}
            id={service.slug}
            className={`scroll-mt-24 py-16 lg:py-20 ${dark ? 'bg-ink text-white' : 'bg-ivory'}`}
          >
            <div className="shell grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <Reveal className={`lg:col-span-6 ${dark ? 'lg:order-2' : ''}`}>
                <img
                  src={serviceImages[service.slug]}
                  alt={`پروژه‌های ${service.title} — آرکووا`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </Reveal>
              <Reveal className="lg:col-span-6" delay={120}>
                <p className={`label ${dark ? 'text-gold' : 'text-gold-muted'}`}>
                  {service.number} — خدمت
                </p>
                <h2
                  className={`mt-4 font-display text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-[1.4] ${
                    dark ? 'text-white' : 'text-ink'
                  }`}
                >
                  {service.title}
                </h2>
                <p
                  className={`mt-5 max-w-lg text-[14px] leading-[1.9] ${
                    dark ? 'text-white/60' : 'text-ink/65'
                  }`}
                >
                  {service.description}
                </p>
                <ul
                  className={`mt-7 grid gap-3 sm:grid-cols-2 ${
                    dark ? 'text-white/70' : 'text-ink/70'
                  }`}
                >
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-[12.5px] leading-[1.9]">
                      <span className="mt-2 h-px w-4 shrink-0 bg-gold" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/contact?service=${service.slug}`}
                  className={`group mt-8 inline-flex items-center gap-3 text-[11px] font-semibold leading-[1.8] transition-colors ${
                    dark ? 'text-gold hover:text-white' : 'text-gold-muted hover:text-ink'
                  }`}
                >
                  درباره {service.title} بیشتر بدانید
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </Link>
              </Reveal>
            </div>
          </section>
        )
      })}

      <ProcessSection />

      <section className="bg-ink py-20 text-white lg:py-24">
        <div className="shell flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="label text-gold">مشاوره</p>
            <h2 className="mt-4 max-w-xl font-display text-[clamp(1.9rem,3.2vw,2.8rem)] font-medium leading-[1.5]">
              مطمئن نیستید کدام خدمت را نیاز دارید؟ با هم پیدا می‌کنیم.
            </h2>
          </div>
          <Button to="/contact" variant="light">
            رزرو جلسه مشاوره
          </Button>
        </div>
      </section>
    </>
  )
}
