import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useContent } from '../../context/ContentContext.jsx';

export default function PromoBanners() {
  const { content } = useContent();
  const promos = content?.promos;
  if (!promos) return null;

  const { limited, club } = promos;

  return (
    <section className="container-x grid gap-3 py-10 lg:grid-cols-2 lg:gap-4 lg:py-14">
      <article className="relative overflow-hidden rounded-xl bg-ink">
        <div className="relative z-10 flex h-full max-w-[58%] flex-col justify-center p-6 sm:p-8">
          <h2 className="text-[19px] font-black leading-[1.4] text-white sm:text-[23px]">
            {limited.title}
            <br />
            <span className="text-lime">{limited.accent}</span>
          </h2>
          <p className="mt-2.5 max-w-xs text-[11.5px] leading-6 text-white/60">{limited.description}</p>
          <Link
            to={limited.href}
            className="mt-4 inline-flex w-fit items-center gap-1.5 border-b border-white/30 pb-0.5 text-[11.5px] font-semibold text-white transition-colors hover:border-lime hover:text-lime"
          >
            {limited.cta}
            <ArrowLeft className="h-3 w-3" />
          </Link>
        </div>
        <img
          src={limited.image}
          alt={limited.cta}
          loading="lazy"
          className="absolute inset-y-0 left-0 h-full w-[52%] object-cover opacity-90"
        />
        <div className="absolute inset-y-0 left-0 w-[52%] bg-gradient-to-l from-ink via-ink/30 to-transparent" />
      </article>

      <article className="relative overflow-hidden rounded-xl bg-cloud">
        <div className="relative z-10 flex h-full max-w-[58%] flex-col justify-center p-6 sm:p-8">
          <h2 className="text-[19px] font-black leading-[1.4] text-ink sm:text-[23px]">{club.title}</h2>
          <p className="mt-2.5 max-w-xs text-[11.5px] leading-6 text-muted">{club.description}</p>
          <Link
            to={club.href}
            className="mt-4 inline-flex w-fit items-center gap-1.5 border-b border-ink/25 pb-0.5 text-[11.5px] font-semibold text-ink transition-colors hover:border-ink hover:text-lime-dark"
          >
            {club.cta}
            <ArrowLeft className="h-3 w-3" />
          </Link>
        </div>
        <img
          src={club.image}
          alt={club.cta}
          loading="lazy"
          className="absolute inset-y-0 left-0 h-full w-[46%] object-cover"
        />
        <div className="absolute inset-y-0 left-0 w-[46%] bg-gradient-to-l from-cloud via-cloud/10 to-transparent" />
      </article>
    </section>
  );
}
