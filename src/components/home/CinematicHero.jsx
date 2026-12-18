import { useEffect, useRef, useState } from 'react'
import Button from '../Button'
import useScrollVideoScrub from '../../hooks/useScrollVideoScrub'

/* Extra scroll distance (in viewport heights) that drives the video timeline. */
const SCROLL_LENGTH = { desktop: 200, tablet: 170, mobile: 130 }

const MEDIA = {
  desktop: { src: '/video/hero-scrub-2.mp4', poster: '/video/hero-poster-2.jpg' },
  mobile: { src: '/video/hero-scrub-2-mobile.mp4', poster: '/video/hero-poster-2.jpg' },
}

const readLayout = () => {
  if (window.matchMedia('(max-width: 767px)').matches) return 'mobile'
  if (window.matchMedia('(max-width: 1023px)').matches) return 'tablet'
  return 'desktop'
}

function HeroCopy({ innerRef, className = '' }) {
  return (
    <div ref={innerRef} className={`relative max-w-[720px] ps-6 lg:ps-8 ${className}`}>
      <span className="absolute start-0 top-1 h-14 w-px bg-gold/70 lg:top-[44px] lg:h-16" />

      <div className="relative animate-hero-in lg:top-[40px]" style={{ animationDelay: '80ms' }}>
        <p className="label text-gold">معماری الهام‌بخش</p>
      </div>

      <h1
        className="relative top-7 mt-5 animate-hero-in font-display text-[clamp(2.05rem,4.4vw,3.9rem)] font-medium leading-[1.45] text-white sm:top-8 lg:top-9"
        style={{ animationDelay: '180ms' }}
      >
        ما فضاهایی <em className="not-italic text-gold">ماندگار</em> می‌سازیم؛
        <br />
        متناسب با رؤیای شما.
      </h1>

      <p
        className="mt-6 max-w-lg animate-hero-in text-[15px] leading-[1.95] text-white/70 lg:text-[16px]"
        style={{ animationDelay: '300ms' }}
      >
        از نخستین ایده تا آخرین جزئیات اجرا، فضاهایی منحصربه‌فرد خلق می‌کنیم که کیفیت زندگی را
        ارتقا می‌دهند و در گذر زمان ماندگار می‌مانند.
      </p>

      <div className="mt-9 animate-hero-in" style={{ animationDelay: '420ms' }}>
        <Button href="#featured-projects" variant="light">
          مشاهده پروژه‌ها
        </Button>
      </div>
    </div>
  )
}

export default function CinematicHero() {
  const sectionRef = useRef(null)
  const layerRef = useRef(null)
  const contentRef = useRef(null)
  const barRef = useRef(null)
  const percentRef = useRef(null)
  const hintRef = useRef(null)
  const videoRef = useRef(null)

  const [layout, setLayout] = useState(readLayout)
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  const media = layout === 'mobile' ? MEDIA.mobile : MEDIA.desktop

  useEffect(() => {
    const onResize = () => setLayout(readLayout())
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => setReduced(motion.matches)
    window.addEventListener('resize', onResize)
    motion.addEventListener('change', onMotion)
    return () => {
      window.removeEventListener('resize', onResize)
      motion.removeEventListener('change', onMotion)
    }
  }, [])

  /* iOS only allows seeking a video that was unlocked by a gesture. */
  useEffect(() => {
    if (reduced) return undefined
    const unlock = () => {
      const video = videoRef.current
      if (!video) return
      const attempt = video.play()
      if (attempt && typeof attempt.then === 'function') {
        attempt.then(() => video.pause()).catch(() => {})
      } else {
        video.pause()
      }
    }
    window.addEventListener('touchstart', unlock, { once: true, passive: true })
    return () => window.removeEventListener('touchstart', unlock)
  }, [reduced, media.src])

  useScrollVideoScrub({
    sectionRef,
    videoRef,
    layerRef,
    contentRef,
    barRef,
    percentRef,
    hintRef,
    source: media.src,
    enabled: !reduced && !failed,
  })

  const stageHeight = reduced ? '100dvh' : `calc(100dvh + ${SCROLL_LENGTH[layout]}vh)`

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-night"
      style={{ height: stageHeight }}
      aria-label="معرفی آرکووا"
      data-hero
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* لایه رسانه — تصویر پوستر تا آماده شدن ویدیو صحنه را نگه می‌دارد */}
        <div className="absolute inset-0">
          <div ref={layerRef} data-hero-layer className="absolute -inset-[6%] will-change-transform">
            <img
              src={media.poster}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-center"
              fetchpriority="high"
            />
            <video
              key={media.src}
              ref={videoRef}
              data-hero-video
              src={media.src}
              poster={media.poster}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              aria-hidden="true"
              tabIndex={-1}
              onLoadedData={() => setReady(true)}
              onCanPlay={() => setReady(true)}
              onError={() => setFailed(true)}
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-silk ${
                ready ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </div>

        {/* پرده سینمایی برای خوانایی متن */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D0E] via-[#0B0D0E]/35 to-[#0A0C0D]/70" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#0A0C0D]/90 via-[#0A0C0D]/30 to-transparent" />

        {/* متن هیرو — با پیشرفت توالی جابه‌جا و محو می‌شود */}
        <div ref={contentRef} data-hero-content className="absolute inset-0 z-20 will-change-[transform,opacity]">
          <div className="shell flex h-full items-end pb-28 pt-28 lg:pb-36">
            <HeroCopy />
          </div>
        </div>

        {/* نشانگر پیشرفت */}
        <div className="absolute bottom-8 end-6 z-20 flex flex-col items-end gap-3 lg:bottom-10 lg:end-12">
          <div className="flex items-center gap-3">
            <span
              ref={hintRef}
              data-hero-hint
              className="hidden text-[12px] text-white/55 sm:inline"
            >
              {failed ? 'ویدیو در دسترس نیست' : ready ? 'برای دیدن، اسکرول کنید' : 'در حال آماده‌سازی'}
            </span>
            <span
              ref={percentRef}
              data-hero-percent
              className="num font-sans text-[12.5px] font-medium text-gold"
            >
              ۰٪
            </span>
          </div>
          <div className="relative h-px w-40 overflow-hidden bg-white/20 sm:w-52">
            <span
              ref={barRef}
              data-hero-bar
              className="absolute inset-0 origin-right bg-gold"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
