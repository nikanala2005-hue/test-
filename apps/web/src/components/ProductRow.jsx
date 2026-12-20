import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ProductCard from './ProductCard';

export function ProductSkeleton({ count = 6 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div className="card-skeleton" key={i}>
          <div className="skeleton sk-img" />
          <div className="sk-body">
            <div className="skeleton" style={{ height: 12, width: '85%' }} />
            <div className="skeleton" style={{ height: 12, width: '55%' }} />
            <div className="skeleton" style={{ height: 16, width: '45%' }} />
            <div className="skeleton" style={{ height: 30, width: '100%' }} />
          </div>
        </div>
      ))}
    </>
  );
}

export default function ProductRow({ title, subtitle, products = [], loading, viewAllTo, quickView, columns = 6, rule = true }) {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h2 className={`section-title ${rule ? 'section-title--rule' : ''}`}>{title}</h2>
            {subtitle && <p className="section-sub">{subtitle}</p>}
          </div>
          {viewAllTo && (
            <Link to={viewAllTo} className="link-more">
              مشاهده همه <ArrowLeft size={13} />
            </Link>
          )}
        </div>
        <div className={`product-grid ${columns === 4 ? 'product-grid--4' : ''}`}>
          {loading ? (
            <ProductSkeleton count={columns} />
          ) : (
            products.map((product) => <ProductCard key={product.id} product={product} onQuickView={quickView} />)
          )}
        </div>
      </div>
    </section>
  );
}
