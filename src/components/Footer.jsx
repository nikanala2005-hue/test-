import { Link } from 'react-router-dom'
import { socials, studio } from '../data/content'
import { LogoMark, MailIcon, PhoneIcon, PinIcon, socialIcons } from './Icons'
import Button from './Button'

function Wireframe() {
  return (
    <svg
      viewBox="0 0 260 220"
      className="pointer-events-none absolute -right-6 bottom-0 hidden h-52 w-60 text-white/[0.13] sm:block"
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
          <h2 className="max-w-[320px] font-display text-[clamp(2.1rem,3.4vw,3.1rem)] font-light leading-[1.1] text-white">
            Let&rsquo;s Build
            <br />
            Something
            <br />
            Extraordinary
          </h2>
          <Button to="/contact" variant="gold" className="mt-9">
            Start your project
          </Button>
        </div>

        <div className="lg:col-span-4 lg:pl-6">
          <ul className="space-y-6 text-[13px] leading-relaxed text-white/70">
            <li className="flex items-start gap-3.5">
              <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <a href={`mailto:${studio.email}`} className="transition-colors hover:text-white">
                {studio.email}
              </a>
            </li>
            <li className="flex items-start gap-3.5">
              <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <a href={studio.phoneHref} className="transition-colors hover:text-white">
                {studio.phone}
              </a>
            </li>
            <li className="flex items-start gap-3.5">
              <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>
                {studio.address[0]}
                <br />
                {studio.address[1]}
              </span>
            </li>
          </ul>

          <p className="mt-9 text-[9.5px] font-semibold uppercase tracking-[0.24em] text-white/40">
            Follow us
          </p>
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
          <Link to="/" className="inline-flex items-center gap-3" aria-label="ARCOVA home">
            <LogoMark className="h-9 w-9 text-gold" />
            <span className="font-display text-[26px] tracking-[0.3em] text-white">ARCOVA</span>
          </Link>
          <p className="mt-6 max-w-[280px] text-[13px] leading-relaxed text-white/50">
            {studio.description}
          </p>
          <Wireframe />
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="shell flex flex-col gap-3 py-6 text-[9px] font-medium uppercase tracking-[0.2em] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <span>&copy; 2026 ARCOVA. All rights reserved.</span>
          <div className="flex items-center gap-8">
            <Link to="/privacy" className="transition-colors hover:text-white/70">
              Privacy Policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-white/70">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
