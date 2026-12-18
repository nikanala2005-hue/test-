import { Link } from 'react-router-dom'
import { footerContact, socials, studio } from '../data/content'
import { LogoMark, MailIcon, PhoneIcon, PinIcon, socialIcons } from './Icons'
import Button from './Button'

function Wireframe() {
  return (
    <svg
      viewBox="0 0 260 220"
      className="pointer-events-none absolute -end-6 bottom-0 hidden h-52 w-60 text-white/[0.13] sm:block"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.8"
      aria-hidden="true"
    >
      <path d="M30 210V70l70-30v170M100 210V40l80 34v136M180 210V74l60 26v110" />
      <path d="M30 100h70M30 130h70M30 160h70M30 190h70M100 90h80M100 120h80M100 150h80M100 180h80M180 105h60M180 135h60M180 165h60M180 195h60" />
      <path d="M20 210h230M55 70l70-30M140 40l80 34M210 74l30 26" />
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-night text-white">
      <div className="shell relative grid gap-14 py-20 lg:grid-cols-12 lg:gap-10 lg:py-24">
        <div className="lg:col-span-4">
          <h2 className="max-w-[340px] font-display text-[clamp(1.9rem,3vw,2.7rem)] font-medium leading-[1.45] text-white">
            بیایید فضایی
            <br />
            متفاوت خلق
            <br />
            کنیم
          </h2>
          <Button to="/contact" variant="gold" className="mt-9">
            شروع پروژه شما
          </Button>
        </div>

        <div className="lg:col-span-4 lg:ps-6">
          <ul className="space-y-6 text-[14px] leading-[1.9] text-white/70">
            <li className="flex items-start gap-3.5">
              <MailIcon className="mt-1 h-4 w-4 shrink-0 text-gold" />
              <a
                href={`mailto:${studio.email}`}
                className="transition-colors hover:text-white"
                dir="ltr"
              >
                {studio.email}
              </a>
            </li>
            <li className="flex items-start gap-3.5">
              <PhoneIcon className="mt-1 h-4 w-4 shrink-0 text-gold" />
              <a
                href={footerContact.phoneHref}
                className="transition-colors hover:text-white"
                aria-label="تماس تلفنی با آرکووا"
              >
                <bdi dir="ltr">{footerContact.phone}</bdi>
              </a>
            </li>
            <li className="flex items-start gap-3.5">
              <PinIcon className="mt-1 h-4 w-4 shrink-0 text-gold" />
              <span>
                {footerContact.address[0]}
                <br />
                {footerContact.address[1]}
              </span>
            </li>
          </ul>

          <p className="mt-9 text-[12px] font-medium text-white/40">ما را دنبال کنید</p>
          <div className="mt-4 flex items-center gap-2.5">
            {socials.map((social) => {
              const Icon = socialIcons[social.label]
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/60 transition-all duration-300 hover:border-gold hover:text-gold"
                >
                  <Icon />
                </a>
              )
            })}
          </div>
        </div>

        <div className="relative lg:col-span-4">
          <Link to="/" className="inline-flex items-center gap-3" aria-label="صفحه اصلی آرکووا">
            <LogoMark className="h-9 w-9 text-gold" />
            <span className="font-display text-[26px] tracking-[0.3em] text-white">ARCOVA</span>
          </Link>
          <p className="mt-6 max-w-[300px] text-[13.5px] leading-[1.95] text-white/50">
            {studio.description}
          </p>
          <Wireframe />
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="shell flex flex-col gap-3 py-6 text-[12px] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <span>&copy; ۱۴۰۵ ARCOVA. تمامی حقوق محفوظ است.</span>
          <div className="flex items-center gap-8">
            <Link to="/privacy" className="transition-colors hover:text-white/70">
              حریم خصوصی
            </Link>
            <Link to="/terms" className="transition-colors hover:text-white/70">
              شرایط استفاده
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
