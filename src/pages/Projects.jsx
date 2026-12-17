import { useMemo, useState } from 'react'
import PageMeta from '../components/PageMeta'
import PageHero from '../components/PageHero'
import ProjectCard from '../components/ProjectCard'
import Reveal from '../components/Reveal'
import Button from '../components/Button'
import { projectFilters } from '../data/content'
import { getProjects } from '../lib/store'

const heroImage =
  'https://images.unsplash.com/photo-1416331108676-a22ccb276e35?auto=format&fit=crop&w=2200&q=80'

export default function Projects() {
  const all = useMemo(() => getProjects(), [])
  const [filter, setFilter] = useState('All')
  const visible = filter === 'All' ? all : all.filter((project) => project.filter === filter)

  return (
    <>
      <PageMeta
        title="Projects — ARCOVA Architecture & Construction"
        description="Selected residential, commercial, interior and luxury villa projects by ARCOVA across the United States."
      />

      <PageHero
        label="Portfolio"
        title={
          <>
            Selected
            <br />
            Works.
          </>
        }
        description="A selection of houses, workplaces and public spaces built over fifteen years of practice."
        image={heroImage}
      />

      <section className="bg-ivory py-16 lg:py-24">
        <div className="shell">
          <div className="flex flex-col gap-6 border-b border-ink/10 pb-8 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-wrap gap-x-7 gap-y-3">
              {projectFilters.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  aria-pressed={filter === option}
                  className={`text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors duration-300 ${
                    filter === option ? 'text-gold-muted' : 'text-ink/45 hover:text-ink'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
            <p className="text-[10.5px] uppercase tracking-[0.2em] text-ink/40">
              {visible.length} {visible.length === 1 ? 'project' : 'projects'}
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((project, index) => (
              <Reveal key={project.slug} delay={(index % 3) * 90}>
                <ProjectCard project={project} className="aspect-[4/5]" />
              </Reveal>
            ))}
          </div>

          {visible.length === 0 && (
            <p className="py-24 text-center text-[13px] text-ink/50">
              No projects in this category yet. Please check back soon.
            </p>
          )}
        </div>
      </section>

      <section className="bg-ink py-20 text-white lg:py-24">
        <div className="shell flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="label text-gold">Your project next</p>
            <h2 className="mt-4 max-w-xl font-display text-[clamp(1.9rem,3.2vw,2.8rem)] font-light leading-tight">
              Every commission begins with a conversation.
            </h2>
          </div>
          <Button to="/contact" variant="light">
            Get in touch
          </Button>
        </div>
      </section>
    </>
  )
}
