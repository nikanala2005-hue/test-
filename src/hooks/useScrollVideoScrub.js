import { useEffect } from 'react'
import { faNum } from '../lib/format'

/**
 * Maps the scroll position inside `sectionRef` onto a frame of `videoRef`.
 *
 * The whole loop runs in a single requestAnimationFrame pass and writes
 * directly to the DOM nodes, so React never re-renders while scrolling.
 * Seeks are coalesced: a new currentTime is only issued when the previous
 * one has landed, and the latest target is picked up on the following frame.
 */

const clamp01 = (value) => (value < 0 ? 0 : value > 1 ? 1 : value)
const smoothstep = (edge0, edge1, value) => {
  const t = clamp01((value - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

/* Less than one frame of the 24fps source — anything finer is invisible. */
const SEEK_EPSILON = 0.02

export default function useScrollVideoScrub({
  sectionRef,
  videoRef,
  layerRef,
  contentRef,
  barRef,
  percentRef,
  hintRef,
  source,
  enabled = true,
}) {
  useEffect(() => {
    if (!enabled) return undefined
    const section = sectionRef.current
    const video = videoRef.current
    if (!section || !video) return undefined

    let rafId = 0
    let running = false
    let duration = 0
    let sectionTop = 0
    let distance = 1
    let progress = 0
    let lastSeek = -1
    let lastPercent = -1

    const measure = () => {
      const rect = section.getBoundingClientRect()
      sectionTop = rect.top + window.scrollY
      distance = Math.max(1, rect.height - window.innerHeight)
    }

    const paint = (p) => {
      const layer = layerRef.current
      if (layer) {
        const scale = 1 + 0.075 * p
        const tilt = 0.9 * (1 - smoothstep(0, 0.35, p))
        const lift = -2.4 * p
        layer.style.transform = `perspective(1800px) translate3d(0, ${lift.toFixed(3)}%, 0) rotateX(${tilt.toFixed(3)}deg) scale(${scale.toFixed(4)})`
      }

      const content = contentRef.current
      if (content) {
        const fade = 1 - smoothstep(0.05, 0.44, p)
        content.style.opacity = fade.toFixed(3)
        content.style.transform = `translate3d(0, ${(-64 * p).toFixed(2)}px, 0)`
        content.style.pointerEvents = fade < 0.12 ? 'none' : 'auto'
      }

      const bar = barRef.current
      if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`

      const percent = percentRef.current
      if (percent) {
        const value = Math.round(p * 100)
        if (value !== lastPercent) {
          percent.textContent = `${faNum(value)}٪`
          lastPercent = value
        }
      }

      const hint = hintRef.current
      if (hint) hint.style.opacity = clamp01(1 - p * 3.2).toFixed(3)
    }

    const syncDuration = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        duration = video.duration
        lastSeek = -1
      }
    }

    const seekTo = (time) => {
      if (!duration) return
      const target = Math.min(duration - 0.001, Math.max(0, time))
      if (Math.abs(target - lastSeek) < SEEK_EPSILON || video.seeking) return
      lastSeek = target
      if (typeof video.fastSeek === 'function') video.fastSeek(target)
      else video.currentTime = target
    }

    const tick = () => {
      rafId = requestAnimationFrame(tick)
      const next = clamp01((window.scrollY - sectionTop) / distance)
      /* A jump (anchor, restored scroll) should not sweep the video. */
      if (Math.abs(next - progress) > 0.25) progress = next
      else progress += (next - progress) * 0.18
      if (Math.abs(next - progress) < 0.0008) progress = next
      paint(progress)
      seekTo(progress * duration)
    }

    const start = () => {
      if (running) return
      running = true
      measure()
      rafId = requestAnimationFrame(tick)
    }

    const stop = () => {
      running = false
      if (rafId) cancelAnimationFrame(rafId)
      rafId = 0
    }

    const prime = () => {
      syncDuration()
      video.pause()
      if (video.readyState >= 1) {
        video.currentTime = 0
        lastSeek = 0
      }
      paint(progress)
    }

    const onResize = () => {
      measure()
      paint(clamp01((window.scrollY - sectionTop) / distance))
    }

    video.addEventListener('loadedmetadata', prime)
    video.addEventListener('durationchange', syncDuration)
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)

    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { rootMargin: '20% 0px' },
    )
    observer.observe(section)

    if (video.readyState >= 1) prime()
    else paint(0)
    start()

    return () => {
      stop()
      observer.disconnect()
      video.removeEventListener('loadedmetadata', prime)
      video.removeEventListener('durationchange', syncDuration)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
    }
  }, [enabled, source, sectionRef, videoRef, layerRef, contentRef, barRef, percentRef, hintRef])
}
