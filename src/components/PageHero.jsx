export default function PageHero({ label, title, description, image, children }) {
  return (
    <section className="relative flex min-h-[54vh] items-end overflow-hidden bg-ink pb-16 pt-36 lg:min-h-[64vh] lg:pb-20 lg:pt-44">
      <img
        src={image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        fetchpriority="high"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D0E]/92 via-[#0B0D0E]/65 to-[#0B0D0E]/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E] via-transparent to-[#0B0D0E]/40" />

      <div className="shell relative">
        <div className="flex items-center gap-4">
          <span className="h-px w-8 bg-gold" />
          <p className="label text-gold">{label}</p>
        </div>
        <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.6rem,5.4vw,4.8rem)] font-light leading-[1.05] text-white">
          {title}
        </h1>
        {description && (
          <p className="mt-6 max-w-xl text-[14.5px] leading-relaxed text-white/65">{description}</p>
        )}
        {children}
      </div>
    </section>
  )
}
