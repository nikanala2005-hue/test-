import { Link } from 'react-router-dom'
import { ArrowRight } from './Icons'

const styles = {
  light: 'bg-[#EDE6D8] text-ink hover:bg-gold hover:text-ink',
  gold: 'bg-gold text-ink hover:bg-[#caa974]',
  'outline-dark': 'border border-ink/25 text-ink hover:border-gold-muted hover:text-gold-muted',
  'outline-light': 'border border-white/35 text-white hover:border-gold hover:text-gold',
  'outline-gold': 'border border-gold/60 text-gold hover:bg-gold hover:text-ink',
}

export default function Button({
  children,
  to,
  href,
  type = 'button',
  variant = 'light',
  arrow = true,
  className = '',
  onClick,
  disabled,
}) {
  const classes = `group inline-flex items-center justify-center gap-3 px-7 py-4 text-[12.5px] font-medium leading-none transition-all duration-500 ease-silk disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant] || styles.light} ${className}`

  const content = (
    <>
      <span>{children}</span>
      {arrow && (
        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-500 ease-silk group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
      )}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} onClick={onClick}>
        {content}
      </Link>
    )
  }

  if (href) {
    const external = /^https?:/.test(href)
    return (
      <a
        href={href}
        className={classes}
        onClick={onClick}
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      >
        {content}
      </a>
    )
  }

  return (
    <button type={type} className={classes} onClick={onClick} disabled={disabled}>
      {content}
    </button>
  )
}
