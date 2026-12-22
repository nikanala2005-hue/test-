import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import SectionHeader from '../ui/SectionHeader.jsx';
import { Skeleton } from '../ui/Skeleton.jsx';
import { useContent } from '../../context/ContentContext.jsx';

export default function CategoryGrid() {
  const { content } = useContent();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/categories')
      .then((data) => setCategories(data))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="container-x py-10 lg:py-14">
      <SectionHeader
        title={content?.categories?.title || 'خرید بر اساس دسته‌بندی'}
        href={content?.categories?.href || '/products'}
      />

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="aspect-[4/5] w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/products?category=${category.slug}`}
              className="group relative block overflow-hidden rounded-lg bg-cloud"
            >
              <div className="aspect-[4/5] w-full overflow-hidden">
                <img
                  src={category.image}
                  alt={category.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.08]"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent transition-opacity duration-300 group-hover:from-ink/90" />
              <div className="absolute inset-x-0 bottom-0 flex flex-col items-center pb-5 text-center">
                <h3 className="text-[14px] font-bold text-white lg:text-[15px]">{category.title}</h3>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-white/80 underline decoration-white/40 underline-offset-4 transition-colors group-hover:text-lime">
                  همین حالا خرید کنید
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
