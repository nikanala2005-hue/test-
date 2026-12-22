import ProductCard from './ProductCard.jsx';

export default function ProductGrid({ products, columns = 6, className = '' }) {
  const gridClass =
    columns === 4
      ? 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
      : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6';

  return (
    <div className={`grid gap-3 sm:gap-4 ${gridClass} ${className}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
