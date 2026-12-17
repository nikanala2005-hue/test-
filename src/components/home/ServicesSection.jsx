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
            <p className="label text-gold">خدمات ما</p>
          </div>
          <h2 className="mt-6 font-display text-[clamp(1.75rem,2.8vw,2.5rem)] font-medium leading-[1.5] text-white">
            راهکارهای
            <br />
            جامع
          </h2>
          <p className="mt-6 max-w-[300px] text-[14.5px] leading-[1.95] text-white/55">
            تخصص یکپارچه در تمام مراحل طراحی و ساخت.
          </p>
          <Button to="/services" variant="outline-light" className="mt-9">
            مشاهده خدمات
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
                  <h3 className="mt-6 text-[13.5px] font-medium leading-[1.7] text-white">
                    {service.short}
                  </h3>
                  <p className="mt-3 text-[12.5px] leading-[1.85] text-white/45">{service.blurb}</p>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
