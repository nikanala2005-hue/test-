import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { navigation, socials, studio } from '../data/content'
import { LogoMark, MenuIcon, CloseIcon, ArrowRight, socialIcons, MailIcon, PhoneIcon, PinIcon } from './Icons'
import { faNum } from '../lib/format'

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-silk ${
          scrolled ? 'bg-[#0C0F10]/95 backdrop-blur-xl' : 'bg-transparent'
        }`}
      >
        <div className="shell flex h-20 items-center justify-between gap-6 lg:h-[96px]">
          <Link to="/" className="flex items-center gap-3.5" aria-label="صفحه اصلی آرکووا">
            <LogoMark className="h-10 w-10 shrink-0 text-gold lg:h-11 lg:w-11" />
            <span className="flex flex-col">
              <span className="font-display text-[22px] leading-none tracking-[0.3em] text-white lg:text-[25px]">
                ARCOVA
              </span>
              <span className="mt-2 text-[10px] font-medium leading-none text-white/45 lg:text-[11px]">
                {studio.tagline}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="منوی اصلی">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `link-underline text-[13.5px] font-medium transition-colors duration-300 ${
                    isActive ? 'active text-gold' : 'text-white/75 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/contact"
              className="hidden items-center gap-2.5 rounded-full border border-white/35 px-6 py-3 text-[12.5px] font-medium text-white transition-all duration-500 hover:border-gold hover:text-gold sm:inline-flex"
            >
              ارتباط با ما
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="باز کردن منو"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/30 text-white transition-colors duration-300 hover:border-gold hover:text-gold lg:h-11 lg:w-11"
            >
              <MenuIcon />
            </button>
          </div>
        </div>
        <div
          className={`h-px w-full origin-left bg-gradient-to-r from-transparent via-gold/60 to-transparent transition-opacity duration-500 ${
            scrolled ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </header>

      {/* منوی موبایل و منوی کامل */}
      <div
        className={`fixed inset-0 z-[60] transition-opacity duration-500 ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!open}
      >
        <button
          type="button"
          aria-label="بستن منو"
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
        <aside
          className={`absolute end-0 top-0 flex h-full w-full max-w-[420px] flex-col justify-between overflow-y-auto border-s border-white/10 bg-[#0C0F10] px-8 pb-10 pt-7 transition-transform duration-500 ease-silk ${
            open ? 'translate-x-0' : 'translate-x-full rtl:-translate-x-full'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-3">
                <LogoMark className="h-9 w-9 text-gold" />
                <span className="font-display text-xl tracking-[0.3em] text-white">ARCOVA</span>
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="بستن منو"
                className="grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white transition-colors hover:border-gold hover:text-gold"
              >
                <CloseIcon />
              </button>
            </div>

            <nav className="mt-14 flex flex-col" aria-label="منو">
              {navigation.map((item, index) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `group flex items-baseline justify-between border-b border-white/10 py-5 font-display text-2xl transition-colors duration-300 ${
                      isActive ? 'text-gold' : 'text-white hover:text-gold'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  <span className="text-[11px] font-sans text-white/30 num">
                    {faNum(String(index + 1).padStart(2, '0'))}
                  </span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="mt-12 space-y-5 text-white/60">
            <div className="flex items-center gap-3 text-[13.5px]">
              <MailIcon className="h-4 w-4 text-gold" />
              <a href={`mailto:${studio.email}`} className="hover:text-white" dir="ltr">
                {studio.email}
              </a>
            </div>
            <div className="flex items-center gap-3 text-[13.5px]">
              <PhoneIcon className="h-4 w-4 text-gold" />
              <a href={studio.phoneHref} className="hover:text-white">
                <bdi>{studio.phone}</bdi>
              </a>
            </div>
            <div className="flex items-start gap-3 text-[13.5px]">
              <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>
                {studio.address[0]}
                <br />
                {studio.address[1]}
              </span>
            </div>
            <div className="flex items-center gap-3 pt-2">
              {socials.map((social) => {
                const Icon = socialIcons[social.label]
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-gold hover:text-gold"
                  >
                    <Icon />
                  </a>
                )
              })}
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}
