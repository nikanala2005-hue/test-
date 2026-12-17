import { Link } from 'react-router-dom'
import { articles } from '../../data/content'
import { ArrowRight } from '../Icons'
import Reveal from '../Reveal'
import Button from '../Button'

export default function InsightsSection() {
  return (
    <section className="bg-night py-20 text-white lg:py-28">
      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-3">
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-gold" />
            <p className="label text-gold">Insights</p>
          </div>
          <h2 className="mt-6 font-display text-[clamp(2.2rem,3.2vw,2.95rem)] font-light leading-[1.1] text-white">
            Ideas. Trends.
            <br />
            Inspiration.
          </h2>
          <Button to="/insights" variant="outline-light" className="mt-9">
            View all articles
          </Button>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-3 lg:gap-5">
          {articles.map((article, index) => (
            <Reveal key={article.slug} delay={index * 110}>
              <Link to={`/insights/${article.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden bg-ink2">
                  <img
                    src={article.image}
                    alt={article.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-[1200ms] ease-silk group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent opacity-70" />
                </div>
                <p className="mt-5 text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                  {article.date}
                </p>
                <h3 className="mt-2.5 max-w-[280px] font-display text-[19px] leading-snug text-white transition-colors duration-300 group-hover:text-gold">
                  {article.title}
                </h3>
                <span className="mt-4 inline-flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-gold">
                  Read more
                  <ArrowRight className="h-3 w-3 transition-transform duration-500 group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
