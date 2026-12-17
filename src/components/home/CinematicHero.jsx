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
    <div ref={innerRef} className={`relative max-w-[680px] pl-6 lg:pl-8 ${className}`}>
      <span className="absolute left-0 top-1 h-14 w-px bg-gold/70 lg:h-16" />

      <div className="animate-hero-in" style={{ animationDelay: '80ms' }}>
        <p className="label text-gold">Architecture that inspires</p>
      </div>

      <h1
        className="mt-6 animate-hero-in font-display text-[clamp(2.9rem,6vw,5.3rem)] font-light leading-[1.03] tracking-[-0.01em] text-white"
        style={{ animationDelay: '180ms' }}
      >
        We Build
        <br />
        <em className="font-normal italic text-gold">Timeless Spaces.</em>
        <br />
        Built Around You.
      </h1>

      <p
        className="mt-7 max-w-md animate-hero-in text-[14px] leading-relaxed text-white/70 lg:text-[15px]"
        style={{ animationDelay: '300ms' }}
      >
        From concept to completion, we craft extraordinary spaces that elevate living and stand the
        test of time.
      </p>

      <div className="mt-9 animate-hero-in" style={{ animationDelay: '420ms' }}>
        <Button href="#featured-projects" variant="light">
          Explore our work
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
      aria-label="ARCOVA introduction"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* Media stack — the poster holds the frame until the video can paint. */}
        <div className="absolute inset-0">
          <div ref={layerRef} className="absolute -inset-[6%] will-change-transform">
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

        {/* Cinematic grade for text legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D0E] via-[#0B0D0E]/35 to-[#0A0C0D]/70" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A0C0D]/90 via-[#0A0C0D]/30 to-transparent" />

        {/* Hero copy — drifts and fades as the sequence advances */}
        <div ref={contentRef} className="absolute inset-0 z-20 will-change-[transform,opacity]">
          <div className="shell flex h-full items-end pb-28 pt-28 lg:pb-36">
            <HeroCopy />
          </div>
        </div>

        {/* Scroll progress */}
        <div className="absolute bottom-8 right-6 z-20 flex flex-col items-end gap-3 lg:bottom-10 lg:right-12">
          <div className="flex items-center gap-3">
            <span
              ref={hintRef}
              className="hidden text-[9px] font-semibold uppercase tracking-label text-white/55 sm:inline"
            >
              {failed ? 'Sequence unavailable' : ready ? 'Scroll to explore' : 'Loading sequence'}
            </span>
            <span
              ref={percentRef}
              className="font-sans text-[11px] font-medium tabular-nums tracking-[0.18em] text-gold"
            >
              0%
            </span>
          </div>
          <div className="relative h-px w-40 overflow-hidden bg-white/20 sm:w-52">
            <span
              ref={barRef}
              className="absolute inset-0 origin-left bg-gold"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
