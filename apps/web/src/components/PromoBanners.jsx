import { Link } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';

export default function PromoBanners({ banners = [] }) {
  if (!banners.length) return null;
  const [first, second] = banners;

  return (
    <section className="section section--tight">
      <div className="container">
        <div className="promo-grid">
          {first && (
            <div className="promo">
              <div className="promo-bg" style={{ backgroundImage: `url(${first.image})` }} />
              <div className="promo-content">
                <span className="promo-eyebrow">
                  <Clock size={11} style={{ verticalAlign: '-1px', marginInlineEnd: 4 }} />
                  {first.title}
                </span>
                <h3 className="promo-title">{first.subtitle}</h3>
                <p className="promo-sub">{first.text}</p>
                <Link to={first.ctaLink || '/shop'} className="btn btn--primary">
                  {first.ctaLabel || 'مشاهده محصولات'} <ArrowLeft size={14} />
                </Link>
              </div>
            </div>
          )}
          {second && (
            <div className="promo">
              <div className="promo-bg" style={{ backgroundImage: `url(${second.image})` }} />
              <div className="promo-content">
                <span className="promo-eyebrow">{second.title}</span>
                <h3 className="promo-title" style={{ fontSize: 21 }}>
                  {second.subtitle}
                </h3>
                <p className="promo-sub">{second.text}</p>
                <div className="promo-logos">
                  <span>Brembo</span>
                  <span>Bosch</span>
                  <span>NGK</span>
                  <span>K&amp;N</span>
                  <span>KYB</span>
                  <span>Flowmaster</span>
                </div>
                <Link to={second.ctaLink || '/brands'} className="btn btn--primary">
                  {second.ctaLabel || 'مشاهده برندها'} <ArrowLeft size={14} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
