import Link from 'next/link';

export default function CategoryGrid({ categories = [] }) {
  if (categories.length === 0) return null;

  return (
    <section className="shell mt-8">
      <div className="card p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="section-title">
            <span className="h-6 w-1.5 rounded-full bg-brand" />
            خرید بر اساس دسته‌بندی
          </h2>
          <Link href="/shop" className="text-xs font-bold text-brand transition hover:opacity-80">
            همه محصولات ←
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-3 sm:grid-cols-8 sm:gap-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/shop?category=${category.slug}`}
              className="group flex flex-col items-center gap-2.5"
            >
              <span className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-slate-100 bg-soft transition group-hover:border-brand sm:h-[74px] sm:w-[74px]">
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />
                ) : null}
              </span>
              <span className="text-center text-[11px] font-bold leading-4 text-ink transition group-hover:text-brand">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
