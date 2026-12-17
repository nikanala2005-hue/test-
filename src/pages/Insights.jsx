import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageMeta from '../components/PageMeta'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import { ArrowRight, SearchIcon } from '../components/Icons'
import { articles } from '../data/content'

const heroImage =
  'https://images.unsplash.com/photo-1479839672679-a46483c0e7c8?auto=format&fit=crop&w=2200&q=80'

const categories = ['All', ...new Set(articles.map((article) => article.category))]

export default function Insights() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return articles.filter((article) => {
      const inCategory = category === 'All' || article.category === category
      const inQuery =
        !term ||
        article.title.toLowerCase().includes(term) ||
        article.excerpt.toLowerCase().includes(term) ||
        article.category.toLowerCase().includes(term)
      return inCategory && inQuery
    })
  }, [query, category])

  const isFiltering = Boolean(query.trim()) || category !== 'All'
  const featured = !isFiltering ? articles[0] : null
  const rest = featured ? filtered.slice(1) : filtered

  return (
    <>
      <PageMeta
        title="Insights — ARCOVA Architecture & Construction"
        description="Essays on sustainable architecture, adaptable homes and the materials shaping the built environment."
      />

      <PageHero
        label="Insights"
        title={
          <>
            Ideas. Trends.
            <br />
            Inspiration.
          </>
        }
        description="Essays and observations from the studio on architecture, materials and the way we live."
        image={heroImage}
      />

      <section className="bg-ivory py-14 lg:py-20">
        <div className="shell">
          <div className="flex flex-col gap-6 border-b border-ink/10 pb-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-x-7 gap-y-3">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  aria-pressed={category === item}
                  className={`text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors duration-300 ${
                    category === item ? 'text-gold-muted' : 'text-ink/45 hover:text-ink'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <label className="flex w-full items-center gap-3 border border-ink/15 px-4 py-3 lg:w-[300px]">
              <SearchIcon className="h-4 w-4 text-ink/40" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search articles"
                aria-label="Search articles"
                className="w-full bg-transparent text-[12.5px] text-ink outline-none placeholder:text-ink/35"
              />
            </label>
          </div>

          {featured && (
            <Reveal className="mt-10">
              <Link to={`/insights/${featured.slug}`} className="group grid gap-6 lg:grid-cols-12 lg:items-center">
                <div className="overflow-hidden lg:col-span-7">
                  <img
                    src={featured.hero}
                    alt={featured.title}
                    className="aspect-[16/10] w-full object-cover transition-transform duration-[1200ms] ease-silk group-hover:scale-[1.04]"
                  />
                </div>
                <div className="lg:col-span-5 lg:pl-6">
                  <p className="label text-gold-muted">{featured.category}</p>
                  <h2 className="mt-4 font-display text-[clamp(1.9rem,3vw,2.7rem)] font-light leading-[1.15] text-ink transition-colors duration-300 group-hover:text-gold-muted">
                    {featured.title}
                  </h2>
                  <p className="mt-4 max-w-md text-[13.5px] leading-relaxed text-ink/60">
                    {featured.excerpt}
                  </p>
                  <p className="mt-5 text-[10px] uppercase tracking-[0.2em] text-ink/40">
                    {featured.date} · {featured.readTime}
                  </p>
                  <span className="mt-6 inline-flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-gold-muted">
                    Read article
                    <ArrowRight className="h-3 w-3 transition-transform duration-500 group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          )}

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((article, index) => (
              <Reveal key={article.slug} delay={index * 90}>
                <Link to={`/insights/${article.slug}`} className="group block">
                  <div className="overflow-hidden">
                    <img
                      src={article.image}
                      alt={article.title}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-[1200ms] ease-silk group-hover:scale-[1.05]"
                    />
                  </div>
                  <p className="mt-5 text-[9.5px] uppercase tracking-[0.2em] text-ink/40">
                    {article.category} · {article.date}
                  </p>
                  <h3 className="mt-2.5 font-display text-[21px] leading-snug text-ink transition-colors duration-300 group-hover:text-gold-muted">
                    {article.title}
                  </h3>
                  <span className="mt-4 inline-flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-gold-muted">
                    Read more
                    <ArrowRight className="h-3 w-3 transition-transform duration-500 group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="py-24 text-center text-[13px] text-ink/50">
              No articles match your search. Try a different term or category.
            </p>
          )}
        </div>
      </section>
    </>
  )
}
