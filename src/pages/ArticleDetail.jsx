import { Link, useParams } from 'react-router-dom'
import PageMeta from '../components/PageMeta'
import Reveal from '../components/Reveal'
import NotFound from './NotFound'
import { ArrowRight, LinkedInIcon, XIcon } from '../components/Icons'
import { articles } from '../data/content'

export default function ArticleDetail() {
  const { slug } = useParams()
  const article = articles.find((item) => item.slug === slug)

  if (!article) return <NotFound />

  const related = articles.filter((item) => item.slug !== article.slug)
  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''

  return (
    <>
      <PageMeta title={`${article.title} — ARCOVA Insights`} description={article.excerpt} />

      <section className="relative flex min-h-[66vh] items-end overflow-hidden bg-ink pb-14 pt-40">
        <img
          src={article.hero}
          alt={article.title}
          className="absolute inset-0 h-full w-full object-cover"
          fetchpriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E] via-[#0B0D0E]/45 to-[#0B0D0E]/30" />
        <div className="shell relative">
          <Link
            to="/insights"
            className="inline-flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-white/60 transition-colors hover:text-gold"
          >
            <ArrowRight className="h-3 w-3 rotate-180" />
            All insights
          </Link>
          <p className="label mt-8 text-gold">{article.category}</p>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.3rem,4.6vw,4rem)] font-light leading-[1.06] text-white">
            {article.title}
          </h1>
          <p className="mt-5 text-[10.5px] uppercase tracking-[0.2em] text-white/50">
            {article.date} · {article.readTime}
          </p>
        </div>
      </section>

      <article className="bg-ivory py-16 lg:py-24">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8 lg:col-start-3">
            <p className="max-w-2xl font-display text-[clamp(1.3rem,2vw,1.7rem)] font-light leading-[1.5] text-ink/85">
              {article.excerpt}
            </p>
            <div className="mt-10 space-y-10">
              {article.body.map((section, index) => (
                <Reveal key={section.heading} delay={index * 60}>
                  <h2 className="font-display text-2xl font-medium text-ink">{section.heading}</h2>
                  <div className="mt-4 space-y-5 text-[14.5px] leading-[1.85] text-ink/70">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                    ))}
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-ink/10 pt-8">
              <p className="text-[10px] uppercase tracking-[0.2em] text-ink/45">Share this article</p>
              <div className="flex items-center gap-3">
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 text-ink/60 transition-colors hover:border-gold-muted hover:text-gold-muted"
                  aria-label="Share on LinkedIn"
                >
                  <LinkedInIcon />
                </a>
                <a
                  href={`https://x.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(article.title)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 text-ink/60 transition-colors hover:border-gold-muted hover:text-gold-muted"
                  aria-label="Share on X"
                >
                  <XIcon />
                </a>
              </div>
            </div>
          </div>
        </div>
      </article>

      <section className="bg-night py-16 text-white lg:py-20">
        <div className="shell">
          <div className="flex items-center justify-between">
            <p className="label text-gold">Related reading</p>
            <Link
              to="/insights"
              className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-white/50 transition-colors hover:text-gold"
            >
              All articles
            </Link>
          </div>
          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            {related.map((item) => (
              <Link key={item.slug} to={`/insights/${item.slug}`} className="group">
                <div className="overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="aspect-[16/9] w-full object-cover transition-transform duration-[1200ms] ease-silk group-hover:scale-105"
                  />
                </div>
                <p className="mt-5 text-[9.5px] uppercase tracking-[0.2em] text-white/40">
                  {item.category} · {item.date}
                </p>
                <h3 className="mt-2 font-display text-[22px] leading-snug text-white transition-colors group-hover:text-gold">
                  {item.title}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
