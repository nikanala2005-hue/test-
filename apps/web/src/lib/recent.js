const KEY = 'autodrive_recent_v1';

export function readRecent() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordView(product) {
  if (!product?.id) return;
  const entry = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    image: product.image,
    price: product.price,
    comparePrice: product.comparePrice ?? null,
    rating: product.rating,
    reviewCount: product.reviewCount,
    sku: product.sku,
    stock: product.stock,
    inStock: product.inStock,
    discountPercent: product.discountPercent ?? 0,
    brand: product.brand,
    viewedAt: Date.now(),
  };
  const next = [entry, ...readRecent().filter((p) => p.id !== product.id)].slice(0, 12);
  localStorage.setItem(KEY, JSON.stringify(next));
}

export function clearRecent() {
  localStorage.removeItem(KEY);
}
