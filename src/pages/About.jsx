import PageMeta from '../components/PageMeta'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import Button from '../components/Button'
import { history, team } from '../data/content'
import { getStats } from '../lib/store'

const img = (id, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

const principles = [
  {
    label: 'Philosophy',
    title: 'Restraint is the ultimate luxury',
    text: 'We remove until only the essential remains. Proportion, light and material do the work that decoration never can.',
  },
  {
    label: 'Mission',
    title: 'Build what outlives the trend',
    text: 'To design and construct spaces of enduring quality — places that serve their owners beautifully today and still feel right in fifty years.',
  },
  {
    label: 'Vision',
    title: 'A quieter standard for the built world',
    text: 'To prove that considered, low-impact architecture can be the most desirable architecture, one project at a time.',
  },
]

export default function About() {
  const stats = getStats()

  return (
    <>
      <PageMeta
        title="About — ARCOVA Architecture & Construction"
        description="A New York studio of architects, builders and designers creating timeless residential and commercial architecture since 2011."
      />

      <PageHero
        label="About ARCOVA"
        title={
          <>
            Architecture
            <br />
            With Intention.
          </>
        }
        description="A studio of architects, builders and designers working as one team — from the first sketch to the final detail."
        image={img('1518005020951-eccb494ad742', 2200)}
      />

      <section className="bg-ivory py-20 lg:py-28">
        <div className="shell grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-3">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-gold-muted" />
              <p className="label text-gold-muted">The studio</p>
            </div>
          </Reveal>
          <Reveal className="lg:col-span-9" delay={100}>
            <p className="max-w-3xl font-display text-[clamp(1.6rem,2.7vw,2.4rem)] font-light leading-[1.35] text-ink">
              ARCOVA was founded on a simple conviction: that the spaces we inhabit shape the lives
              we lead. We design and build with patience, precision and a deep respect for place.
            </p>
            <div className="mt-10 grid gap-8 text-[14px] leading-relaxed text-ink/65 sm:grid-cols-2">
              <p>
                Our studio brings architecture, interiors and construction under one roof. That
                integration is deliberate — it removes the gaps where ambition usually leaks away
                between drawing and building. The person who designed your stair is the person who
                signs off its handrail.
              </p>
              <p>
                Over fifteen years we have completed more than 320 projects across the United
                States, from hillside houses in California to a LEED Platinum tower in Midtown. The
                scale changes; the standard does not.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-ink py-20 text-white lg:py-24">
        <div className="shell grid gap-10 md:grid-cols-3 md:gap-8">
          {principles.map((item, index) => (
            <Reveal key={item.label} delay={index * 110} className="border-t border-white/12 pt-8">
              <p className="label text-gold">{item.label}</p>
              <h2 className="mt-5 font-display text-2xl font-light leading-snug text-white">
                {item.title}
              </h2>
              <p className="mt-4 text-[13px] leading-relaxed text-white/55">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink">
        <img
          src={img('1600607687939-ce8a6c25118c', 2200)}
          alt="Interior of a contemporary ARCOVA residence with warm oak and stone"
          className="h-[420px] w-full object-cover lg:h-[520px]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-[#0B0D0E]/65" />
        <div className="absolute inset-0 flex items-center">
          <div className="shell">
            <Reveal>
              <p className="label text-gold">In our words</p>
              <blockquote className="mt-6 max-w-3xl font-display text-[clamp(1.7rem,3.4vw,2.9rem)] font-light leading-[1.3] text-white">
                &ldquo;A building should feel inevitable — as though it could not have been placed
                anywhere else, or made any other way.&rdquo;
              </blockquote>
              <p className="mt-6 text-[11px] uppercase tracking-[0.22em] text-white/50">
                Elena Marchetti — Founding Principal
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-ivory py-20 lg:py-28">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-3">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-gold-muted" />
              <p className="label text-gold-muted">Our history</p>
            </div>
            <h2 className="mt-6 font-display text-[clamp(2rem,3vw,2.8rem)] font-light leading-[1.1] text-ink">
              Fifteen years
              <br />
              of building
            </h2>
          </Reveal>
          <div className="lg:col-span-9">
            <ol className="border-t border-ink/10">
              {history.map((item, index) => (
                <Reveal
                  as="li"
                  key={item.year}
                  delay={index * 70}
                  className="grid gap-2 border-b border-ink/10 py-6 sm:grid-cols-[110px_1fr] sm:gap-8"
                >
                  <span className="font-display text-xl text-gold-muted">{item.year}</span>
                  <div>
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-ink/55">
                      {item.text}
                    </p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-ink py-20 text-white lg:py-24">
        <div className="shell">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-gold" />
              <p className="label text-gold">The people</p>
            </div>
            <h2 className="mt-6 max-w-xl font-display text-[clamp(2rem,3.2vw,2.9rem)] font-light leading-[1.1]">
              A small studio
              <br />
              with a long memory
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member, index) => (
              <Reveal key={member.name} delay={index * 90}>
                <div className="group border border-white/12 p-7 transition-colors duration-500 hover:border-gold/45">
                  <span className="font-display text-4xl text-gold/80">{member.initials}</span>
                  <h3 className="mt-8 font-display text-xl text-white">{member.name}</h3>
                  <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-white/40">
                    {member.role}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-14 grid grid-cols-2 gap-8 border-t border-white/10 pt-10 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.id}>
                <p className="font-display text-4xl text-white">
                  {stat.value}
                  {stat.suffix}
                </p>
                <p className="mt-2 text-[10.5px] tracking-wide text-white/45">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ivory py-20 lg:py-24">
        <div className="shell flex flex-col items-start justify-between gap-8 border border-ink/10 px-8 py-12 md:flex-row md:items-center lg:px-12">
          <div>
            <p className="label text-gold-muted">Begin a conversation</p>
            <h2 className="mt-4 max-w-lg font-display text-[clamp(1.8rem,3vw,2.6rem)] font-light leading-tight text-ink">
              Tell us about the place you want to create.
            </h2>
          </div>
          <Button to="/contact" variant="gold">
            Start your project
          </Button>
        </div>
      </section>
    </>
  )
}
