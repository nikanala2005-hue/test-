import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Quote, ArrowLeft, Star } from 'lucide-react';
import { api } from '../lib/api';
import { formatDate, toFa } from '../lib/format';

export default function ReviewsSection() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    api
      .get('/reviews?limit=6')
      .then((data) => setReviews(data.items))
      .catch(() => {});
  }, []);

  if (!reviews.length) return null;

  return (
    <section className="section section--gray">
      <div className="container">
        <div className="section-head">
          <div>
            <h2 className="section-title">نظرات مشتریان</h2>
            <p className="section-sub">تجربه واقعی خریداران اتو درایو</p>
          </div>
          <Link to="/shop" className="link-more">
            همه محصولات <ArrowLeft size={13} />
          </Link>
        </div>
        <div className="product-grid product-grid--3">
          {reviews.slice(0, 3).map((review) => (
            <article className="review-card" key={review.id}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="stars" aria-label={`امتیاز ${review.rating} از ۵`}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} size={13} fill={i <= review.rating ? 'currentColor' : 'none'} className={i <= review.rating ? '' : 'off'} />
                  ))}
                </span>
                <Quote size={16} color="#e2e2e2" />
              </div>
              {review.title && <strong style={{ fontSize: 13 }}>{review.title}</strong>}
              <p className="review-quote">{review.comment}</p>
              <div className="review-author">
                <span className="avatar">{review.author_name?.charAt(0)}</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>{review.author_name}</div>
                  <div style={{ fontSize: 10.5, color: '#999' }}>
                    {review.product_name} · {formatDate(review.created_at)}
                  </div>
                </div>
                <span className="pill-tag" style={{ marginInlineStart: 'auto' }}>
                  خرید تأیید شده
                </span>
              </div>
            </article>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 11.5, color: '#999' }}>
          {toFa(reviews.length)} نظر از خریداران واقعی — پس از تأیید مدیر نمایش داده می‌شود
        </div>
      </div>
    </section>
  );
}
