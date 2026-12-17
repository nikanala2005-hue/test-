import { Link } from 'react-router-dom'
import { services } from '../../data/content'
import { serviceIcons } from '../Icons'
import Reveal from '../Reveal'
import Button from '../Button'

export default function ServicesSection() {
  return (
    <section id="services" className="scroll-mt-24 bg-ink py-20 text-white lg:py-28">
      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-gold" />
            <p className="label text-gold">Our services</p>
          </div>
          <h2 className="mt-6 font-display text-[clamp(2.2rem,3.4vw,3.15rem)] font-light leading-[1.08] text-white">
            End-to-End
            <br />
            Solutions
          </h2>
          <p className="mt-6 max-w-[280px] text-[13.5px] leading-relaxed text-white/55">
            Integrated expertise across every stage of design and construction.
          </p>
          <Button to="/services" variant="outline-light" className="mt-9">
            Explore services
          </Button>
        </Reveal>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-5">
          {services.map((service, index) => {
            const Icon = serviceIcons[service.slug]
            return (
              <Reveal
                key={service.slug}
                delay={index * 90}
                className={index === services.length - 1 ? 'sm:col-span-2 lg:col-span-1' : ''}
              >
                <Link
                  to={`/services#${service.slug}`}
                  className="group flex h-full flex-col items-center border border-white/12 bg-white/[0.015] px-4 py-8 text-center transition-all duration-500 ease-silk hover:-translate-y-1.5 hover:border-gold/45 hover:bg-white/[0.035]"
                >
                  <span className="text-gold transition-transform duration-500 ease-silk group-hover:-translate-y-0.5">
                    <Icon className="h-7 w-7" />
                  </span>
                  <h3 className="mt-6 text-[11px] font-semibold uppercase leading-relaxed tracking-[0.16em] text-white">
                    {service.short}
                  </h3>
                  <p className="mt-3 text-[11.5px] leading-relaxed text-white/45">{service.blurb}</p>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
