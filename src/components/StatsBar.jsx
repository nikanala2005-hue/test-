import { useEffect, useRef, useState } from 'react'
import { statIcons } from './Icons'
import { faNum } from '../lib/format'

function CountUp({ value, suffix = '', start }) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!start) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value)
      return
    }
    let frame
    const duration = 1600
    const begin = performance.now()
    const tick = (now) => {
      const progress = Math.min((now - begin) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(value * eased))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [start, value])

  return (
    <span className="num" data-countup={value} data-suffix={suffix}>
      {faNum(display)}
      {suffix}
    </span>
  )
}

export default function StatsBar({ stats }) {
  const ref = useRef(null)
  const [start, setStart] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setStart(true)
          observer.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className="relative z-30 -mt-14 lg:-mt-16">
      <div className="shell">
        <div className="grid grid-cols-2 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#15191B]/95 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.75)] backdrop-blur-md lg:grid-cols-4 lg:divide-x lg:divide-y-0 lg:rtl:divide-x-reverse">
          {stats.map((stat) => {
            const Icon = statIcons[stat.id] || statIcons.projects
            return (
              <div key={stat.id} className="flex items-center gap-4 px-5 py-6 lg:px-7 lg:py-7">
                <Icon className="h-6 w-6 shrink-0 text-gold" />
                <div>
                  <p className="font-display text-[28px] font-medium leading-none text-white lg:text-[34px]">
                    <CountUp value={stat.value} suffix={stat.suffix} start={start} />
                  </p>
                  <p className="mt-2.5 text-[12.5px] text-white/60">{stat.label}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
