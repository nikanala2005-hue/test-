import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import SectionHeader from '../ui/SectionHeader.jsx';
import ProductGrid from '../product/ProductGrid.jsx';
import { ProductGridSkeleton } from '../ui/Skeleton.jsx';
import { useContent } from '../../context/ContentContext.jsx';

export default function BestSellers() {
  const { content } = useContent();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/products?bestseller=1&sort=popular&limit=6')
      .then((data) => setProducts(data.items || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="container-x pb-4 pt-2 lg:pb-8">
      <SectionHeader
        title={content?.bestsellers?.title || 'پرفروش‌ترین‌ها'}
        href={content?.bestsellers?.href || '/products?sort=popular'}
      />
      {loading ? <ProductGridSkeleton count={6} /> : <ProductGrid products={products} />}
    </section>
  );
}
