import { projects } from '../../data/content'
import ProjectCard from '../ProjectCard'
import Reveal from '../Reveal'
import Button from '../Button'

export default function FeaturedProjects() {
  const [large, ...rest] = projects.filter((project) => project.featured)
  const [stackedA, stackedB, tall] = rest

  return (
    <section id="featured-projects" className="scroll-mt-24 bg-ivory py-20 lg:py-28">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-3 lg:pr-4">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-gold-muted" />
              <p className="label text-gold-muted">Featured projects</p>
            </div>
            <h2 className="mt-6 font-display text-[clamp(2.2rem,3.4vw,3.15rem)] font-light leading-[1.08] text-ink">
              Spaces
              <br />
              That Define
              <br />
              Excellence
            </h2>
            <Button to="/projects" variant="outline-dark" className="mt-9">
              View all projects
            </Button>
          </Reveal>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-9 lg:h-[560px] lg:grid-cols-9">
            <Reveal className="sm:col-span-2 lg:col-span-4 lg:h-full" delay={80}>
              <ProjectCard
                project={large}
                className="aspect-[4/5] h-full sm:aspect-[16/10] lg:aspect-auto"
                eager
              />
            </Reveal>

            <Reveal className="flex flex-col gap-4 lg:col-span-3 lg:h-full" delay={160}>
              <ProjectCard
                project={stackedA}
                titleTop={stackedA.titlePosition === 'top'}
                className="aspect-[16/10] lg:aspect-auto lg:flex-1"
              />
              <ProjectCard
                project={stackedB}
                titleTop={stackedB.titlePosition === 'top'}
                className="aspect-[16/10] lg:aspect-auto lg:flex-1"
              />
            </Reveal>

            <Reveal className="sm:col-span-2 lg:col-span-2 lg:h-full" delay={240}>
              <ProjectCard
                project={tall}
                titleTop={tall.titlePosition === 'top'}
                className="aspect-[3/4] h-full sm:aspect-[16/9] lg:aspect-auto"
              />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
