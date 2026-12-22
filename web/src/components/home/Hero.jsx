import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useContent } from '../../context/ContentContext.jsx';

const extraSlides = [
  {
    label: 'کالکشن دویدن',
    title: 'سبک‌تر بدو،',
    titleLine2: 'دورتر برو.',
    accent: 'با فناوری فوم بازگشتی.',
    description: 'کفش‌های دویدن با کفی ضربه‌گیر و رویه تنفس‌پذیر، برای تمرین‌های روزانه و مسافت‌های طولانی.',
    primaryCta: { label: 'خرید کفش دویدن', href: '/products?category=running' },
    secondaryCta: { label: 'مشاهده مجموعه', href: '/products?category=running&sort=newest' },
    image: '/images/sneaker-13.jpg',
    product: {
      name: 'PEGASUS SERIES',
      description: 'سبک، نرم و آماده برای هر مسیر.',
      cta: 'خرید کنید',
      href: '/product/nike-pegasus-41',
    },
  },
  {
    label: 'فروش ویژه',
    title: 'استایل کلاسیک،',
    titleLine2: 'قیمت استثنایی.',
    accent: 'تا ۴۰٪ تخفیف.',
    description: 'منتخبی از محبوب‌ترین مدل‌های استراید با تخفیف محدود؛ تا پایان موجودی.',
    primaryCta: { label: 'مشاهده تخفیف‌ها', href: '/products?sale=1' },
    secondaryCta: { label: 'همه محصولات', href: '/products' },
    image: '/images/sneaker-09.jpg',
    product: {
      name: 'JORDAN RETRO',
      description: 'آیکون خیابان، با تخفیف ویژه.',
      cta: 'خرید کنید',
      href: '/product/jordan-retro-1-high',
    },
  },
];

export default function Hero() {
  const { content } = useContent();
  const hero = content?.hero;
  const slides = hero ? [hero, ...extraSlides] : extraSlides;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    if (paused || slides.length < 2) return undefined;
    timer.current = setInterval(() => setIndex((value) => (value + 1) % slides.length), 7000);
    return () => clearInterval(timer.current);
  }, [paused, slides.length]);

  if (!hero) {
    return <div className="h-[420px] w-full animate-pulse bg-cloud" />;
  }

  const slide = slides[index] || hero;

  return (
    <section
      className="relative overflow-hidden bg-[#ECEDE8]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div className="container-x relative grid items-center gap-6 py-8 lg:min-h-[600px] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-10 lg:py-12">
        <div className="relative order-2 lg:order-1">
          <div className="relative h-[300px] overflow-hidden rounded-xl sm:h-[380px] lg:h-[500px]">
            <img
              key={slide.image}
              src={slide.image}
              alt={slide.product?.name || 'STRIDE SNEAKERS'}
              className="h-full w-full animate-fade-in object-cover"
              fetchpriority="high"
            />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/25 to-transparent lg:hidden" />
          </div>

          <div className="absolute bottom-4 right-4 w-[190px] rounded-lg bg-white/80 p-3 backdrop-blur-sm lg:bottom-6 lg:right-6 lg:w-[210px]">
            <p className="text-[12px] font-extrabold tracking-wide text-ink">{slide.product?.name}</p>
            <p className="mt-1 text-[10.5px] leading-5 text-muted">{slide.product?.description}</p>
            <Link
              to={slide.product?.href || '/products'}
              className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-lime-dark"
            >
              {slide.product?.cta || 'خرید کنید'}
              <ArrowLeft className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:pe-4">
          <div className="flex items-center gap-2">
            <span className="h-px w-6 bg-lime" />
            <span className="text-[11px] font-semibold tracking-wide text-ink/70">{slide.label}</span>
          </div>

          <h1 className="mt-3 text-[30px] font-black leading-[1.28] tracking-tight text-ink sm:text-[38px] lg:text-[46px]">
            {slide.title}
            <br />
            {slide.titleLine2}
          </h1>
          <p className="mt-1 text-[26px] font-black leading-[1.3] tracking-tight text-lime sm:text-[32px] lg:text-[38px]">
            {slide.accent}
          </p>

          <p className="mt-4 max-w-md text-[12.5px] leading-6 text-ink/60">{slide.description}</p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Link to={slide.primaryCta?.href || '/products'} className="btn-primary px-6 py-3">
              {slide.primaryCta?.label || 'همین حالا خرید کنید'}
            </Link>
            <Link to={slide.secondaryCta?.href || '/products'} className="btn-outline px-6 py-3">
              {slide.secondaryCta?.label || 'مشاهده مجموعه'}
            </Link>
          </div>

          <div className="mt-7 flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {slides.map((item, dotIndex) => (
                <button
                  key={`${item.label}-${dotIndex}`}
                  type="button"
                  onClick={() => setIndex(dotIndex)}
                  aria-label={`اسلاید ${dotIndex + 1}`}
                  aria-current={dotIndex === index}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    dotIndex === index ? 'w-5 bg-ink' : 'w-1.5 bg-ink/25 hover:bg-ink/50'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIndex((value) => (value - 1 + slides.length) % slides.length)}
                aria-label="اسلاید قبلی"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-ink/15 text-ink/70 transition-colors hover:border-ink hover:text-ink"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((value) => (value + 1) % slides.length)}
                aria-label="اسلاید بعدی"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-ink/15 text-ink/70 transition-colors hover:border-ink hover:text-ink"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
