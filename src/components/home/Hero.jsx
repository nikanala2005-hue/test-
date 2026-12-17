import { useEffect, useState } from 'react'
import { heroImage } from '../../data/content'
import Button from '../Button'

export default function Hero() {
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        setOffset(Math.min(window.scrollY, 900))
        frame = 0
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section className="relative flex min-h-[94vh] items-end overflow-hidden bg-ink lg:min-h-[100vh]">
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Contemporary luxury villa at dusk with floor-to-ceiling glass and warm interior lighting"
          className="h-full w-full scale-[1.06] object-cover object-center"
          style={{ transform: `translate3d(0, ${offset * 0.12}px, 0) scale(1.06)` }}
          fetchpriority="high"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#0A0C0D]/95 via-[#0A0C0D]/55 to-[#0A0C0D]/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E] via-[#0B0D0E]/25 to-[#0A0C0D]/70" />

      <div className="shell relative pb-40 pt-36 lg:pb-52 lg:pt-44">
        <div className="relative max-w-[680px] pl-6 lg:pl-8">
          <span className="absolute left-0 top-1 h-14 w-px bg-gold/70 lg:h-16" />

          <div className="animate-hero-in" style={{ animationDelay: '80ms' }}>
            <p className="label text-gold">Architecture that inspires</p>
          </div>

          <h1 className="mt-6 animate-hero-in font-display text-[clamp(2.9rem,6vw,5.3rem)] font-light leading-[1.03] tracking-[-0.01em] text-white" style={{ animationDelay: '180ms' }}>
            We Build
            <br />
            <em className="font-normal italic text-gold">Timeless Spaces.</em>
            <br />
            Built Around You.
          </h1>

          <p className="mt-7 max-w-md animate-hero-in text-[14px] leading-relaxed text-white/70 lg:text-[15px]" style={{ animationDelay: '300ms' }}>
            From concept to completion, we craft extraordinary spaces that elevate living and stand
            the test of time.
          </p>

          <div className="mt-9 animate-hero-in" style={{ animationDelay: '420ms' }}>
            <Button href="#featured-projects" variant="light">
              Explore our work
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
