import { Link } from 'react-router-dom'
import PageMeta from '../components/PageMeta'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import Button from '../components/Button'
import ProcessSection from '../components/home/ProcessSection'
import { services } from '../data/content'
import { ArrowRight } from '../components/Icons'

const img = (id, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

const serviceImages = {
  architecture: img('1600585154340-be6161a56a0c'),
  'residential-construction': img('1613490493576-7fde63acd811'),
  'commercial-builds': img('1486406146926-c627a92ad1ab'),
  'interior-design': img('1600566753086-00f18fb6b3ea'),
  'project-management': img('1479839672679-a46483c0e7c8'),
}

export default function Services() {
  return (
    <>
      <PageMeta
        title="Services — ARCOVA Architecture & Construction"
        description="Architecture, residential construction, commercial builds, interior design and project management — integrated expertise from concept to completion."
      />

      <PageHero
        label="Our services"
        title={
          <>
            End-to-End
            <br />
            Solutions.
          </>
        }
        description="Integrated expertise across every stage of design and construction, delivered by one accountable team."
        image={img('1511818966892-d7d671e672a2', 2200)}
      />

      <section className="bg-ivory py-16 lg:py-20">
        <div className="shell grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-3">
            <p className="label text-gold-muted">What we do</p>
          </Reveal>
          <Reveal className="lg:col-span-9" delay={90}>
            <p className="max-w-3xl font-display text-[clamp(1.5rem,2.4vw,2.1rem)] font-light leading-[1.4] text-ink">
              Five disciplines, one standard. Whether you need a single room reimagined or a
              building delivered from an empty site, the same architects and builders see it through.
            </p>
          </Reveal>
        </div>
      </section>

      {services.map((service, index) => {
        const dark = index % 2 === 1
        return (
          <section
            key={service.slug}
            id={service.slug}
            className={`scroll-mt-24 py-16 lg:py-20 ${dark ? 'bg-ink text-white' : 'bg-ivory'}`}
          >
            <div className="shell grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <Reveal className={`lg:col-span-6 ${dark ? 'lg:order-2' : ''}`}>
                <img
                  src={serviceImages[service.slug]}
                  alt={`${service.title} by ARCOVA`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </Reveal>
              <Reveal className="lg:col-span-6" delay={120}>
                <p className={`label ${dark ? 'text-gold' : 'text-gold-muted'}`}>
                  {service.number} — Service
                </p>
                <h2
                  className={`mt-4 font-display text-[clamp(2rem,3.4vw,2.9rem)] font-light leading-[1.1] ${
                    dark ? 'text-white' : 'text-ink'
                  }`}
                >
                  {service.title}
                </h2>
                <p
                  className={`mt-5 max-w-lg text-[14px] leading-relaxed ${
                    dark ? 'text-white/60' : 'text-ink/65'
                  }`}
                >
                  {service.description}
                </p>
                <ul
                  className={`mt-7 grid gap-3 sm:grid-cols-2 ${
                    dark ? 'text-white/70' : 'text-ink/70'
                  }`}
                >
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-[12.5px]">
                      <span className="mt-2 h-px w-4 shrink-0 bg-gold" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/contact?service=${service.slug}`}
                  className={`group mt-8 inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] transition-colors ${
                    dark ? 'text-gold hover:text-white' : 'text-gold-muted hover:text-ink'
                  }`}
                >
                  Inquire about {service.title.toLowerCase()}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </div>
          </section>
        )
      })}

      <ProcessSection />

      <section className="bg-ink py-20 text-white lg:py-24">
        <div className="shell flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="label text-gold">Consultations</p>
            <h2 className="mt-4 max-w-xl font-display text-[clamp(1.9rem,3.2vw,2.8rem)] font-light leading-tight">
              Not sure which service you need? Let&rsquo;s find out together.
            </h2>
          </div>
          <Button to="/contact" variant="light">
            Book a consultation
          </Button>
        </div>
      </section>
    </>
  )
}
