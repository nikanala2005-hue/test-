import { Link, useParams } from 'react-router-dom'
import PageMeta from '../components/PageMeta'
import Reveal from '../components/Reveal'
import Button from '../components/Button'
import NotFound from './NotFound'
import { ArrowRight, ArrowUpRight } from '../components/Icons'
import { getProject, getProjects } from '../lib/store'

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = getProject(slug)

  if (!project) return <NotFound />

  const projects = getProjects()
  const index = projects.findIndex((item) => item.slug === project.slug)
  const next = projects[(index + 1) % projects.length]

  const meta = [
    { label: 'Location', value: project.location },
    { label: 'Year', value: project.year },
    { label: 'Category', value: project.category },
    { label: 'Scale', value: project.area },
  ]

  return (
    <>
      <PageMeta
        title={`${project.title} — ARCOVA`}
        description={`${project.title}, ${project.location}. ${project.summary}`}
      />

      <section className="relative flex min-h-[74vh] items-end overflow-hidden bg-ink pb-16 pt-40">
        <img
          src={project.hero || project.image}
          alt={`${project.title} in ${project.location}`}
          className="absolute inset-0 h-full w-full object-cover"
          fetchpriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E] via-[#0B0D0E]/40 to-[#0B0D0E]/45" />
        <div className="shell relative">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-white/60 transition-colors hover:text-gold"
          >
            <ArrowRight className="h-3 w-3 rotate-180" />
            All projects
          </Link>
          <p className="label mt-8 text-gold">{project.category}</p>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.6rem,5.6vw,4.8rem)] font-light leading-[1.02] text-white">
            {project.title}
          </h1>
          <p className="mt-4 text-[12px] uppercase tracking-[0.2em] text-white/55">
            {project.location}
          </p>
        </div>
      </section>

      <section className="border-b border-ink/10 bg-ivory">
        <div className="shell grid grid-cols-2 gap-y-8 py-9 sm:grid-cols-4">
          {meta.map((item) => (
            <div key={item.label}>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/40">
                {item.label}
              </p>
              <p className="mt-2 text-[13.5px] text-ink">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ivory py-16 lg:py-24">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-3">
            <p className="label text-gold-muted">The project</p>
            <h2 className="mt-5 font-display text-2xl font-light leading-snug text-ink">
              {project.summary}
            </h2>
          </Reveal>
          <Reveal className="lg:col-span-6" delay={100}>
            <div className="space-y-6 text-[14.5px] leading-relaxed text-ink/70">
              {project.description.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          </Reveal>
          <Reveal className="lg:col-span-3" delay={180}>
            <div className="border-t border-ink/10 pt-6">
              <dl className="space-y-5">
                {project.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/40">
                      {fact.label}
                    </dt>
                    <dd className="mt-1 text-[13px] text-ink/80">{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <Button to="/contact" variant="outline-dark" className="mt-8 w-full justify-between">
                Enquire
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {project.gallery?.length > 0 && (
        <section className="bg-ivory pb-16 lg:pb-24">
          <div className="shell grid gap-4 md:grid-cols-3">
            {project.gallery.map((src, galleryIndex) => (
              <Reveal key={src} delay={galleryIndex * 90}>
                <img
                  src={src}
                  alt={`${project.title} — view ${galleryIndex + 1}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className="bg-night py-16 text-white">
        <div className="shell flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="label text-gold">Next project</p>
            <h2 className="mt-3 font-display text-3xl font-light">{next.title}</h2>
            <p className="mt-1 text-[12px] text-white/50">
              {next.category} · {next.location}
            </p>
          </div>
          <Link
            to={`/projects/${next.slug}`}
            className="group inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-white transition-colors hover:text-gold"
          >
            View project
            <span className="grid h-10 w-10 place-items-center rounded-full border border-white/30 transition-colors group-hover:border-gold">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>
    </>
  )
}
