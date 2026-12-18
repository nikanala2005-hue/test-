import { Link } from 'react-router-dom'
import { ArrowUpRight } from './Icons'

export default function ProjectCard({ project, className = '', titleTop = false, eager = false }) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      data-category={project.filter}
      className={`group relative block overflow-hidden bg-ink2 ${className}`}
      aria-label={`مشاهده پروژه ${project.title}`}
    >
      <img
        src={project.image}
        alt={`${project.title} — ${project.category} در ${project.location}`}
        loading={eager ? 'eager' : 'lazy'}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-silk group-hover:scale-[1.06]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/5" />
      <div className="absolute inset-0 bg-black/0 transition-colors duration-700 group-hover:bg-black/15" />
      <span className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-700 ease-silk group-hover:scale-x-100 rtl:origin-right" />

      <div className={`absolute inset-x-0 p-5 lg:p-6 ${titleTop ? 'top-0' : 'bottom-0'}`}>
        <p className="text-[11px] font-medium text-gold">{project.category}</p>
        <h3 className="mt-2 font-display text-[20px] font-medium leading-[1.5] text-white lg:text-[23px]">
          {project.title}
        </h3>
        <p className="mt-1.5 text-[12.5px] text-white/65">{project.location}</p>
      </div>

      <span className="absolute bottom-5 end-5 grid h-9 w-9 place-items-center rounded-full border border-white/45 text-white transition-all duration-500 ease-silk group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
        <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
      </span>
    </Link>
  )
}
