import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react';
import { toFa } from '../lib/format';

export default function CategoryCarousel({ categories = [] }) {
  const viewport = useRef(null);

  const scrollBy = (direction) => {
    const el = viewport.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.min(el.clientWidth * 0.8, 640), behavior: 'smooth' });
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-head section-head--center">
          <h2 className="title-with-dashes">خرید بر اساس دسته‌بندی</h2>
          <p className="section-sub">قطعات اورجینال و عملکردی برای هر بخش خودرو</p>
        </div>

        <div style={{ position: 'relative' }}>
          <div className="cat-viewport" ref={viewport}>
            <div className="cat-track">
              {categories.map((cat) => (
                <Link to={`/shop?category=${cat.slug}`} className="cat-card" key={cat.id}>
                  <div className="cat-thumb">
                    {cat.image ? <img src={cat.image} alt={cat.name} loading="lazy" /> : null}
                  </div>
                  <div className="cat-name">{cat.name}</div>
                  <span className="cat-link">
                    مشاهده بیشتر <ArrowLeft size={11} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <div className="carousel-nav" style={{ position: 'absolute', insetInlineEnd: 0, top: -44 }}>
            <button type="button" className="carousel-btn" onClick={() => scrollBy(-1)} aria-label="دسته‌بندی‌های قبلی">
              <ChevronRight size={17} />
            </button>
            <button type="button" className="carousel-btn" onClick={() => scrollBy(1)} aria-label="دسته‌بندی‌های بعدی">
              <ChevronLeft size={17} />
            </button>
          </div>
        </div>

        {categories.length > 0 && (
          <div style={{ textAlign: 'center', marginTop: 18, fontSize: 11.5, color: '#999' }}>
            {toFa(categories.length)} دسته‌بندی تخصصی · بیش از هزار قطعه اورجینال
          </div>
        )}
      </div>
    </section>
  );
}
