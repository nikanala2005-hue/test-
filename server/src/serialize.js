export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const PRODUCT_SELECT = `
  select p.*,
    b.name as brand_name, b.slug as brand_slug,
    c.title as category_title, c.slug as category_slug,
    coalesce((select json_agg(url order by sort_order, id) from product_images where product_id = p.id), '[]') as images,
    coalesce((select json_agg(json_build_object('name', name, 'hex', hex) order by id) from product_colors where product_id = p.id), '[]') as colors,
    coalesce((select json_agg(json_build_object('size', size, 'stock', stock) order by id) from product_sizes where product_id = p.id), '[]') as sizes
  from products p
  left join brands b on b.id = p.brand_id
  left join categories c on c.id = p.category_id
`;

export function mapProduct(row) {
  const sizes = row.sizes || [];
  const comparePrice = row.compare_price || null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: { name: row.brand_name, slug: row.brand_slug },
    category: { title: row.category_title, slug: row.category_slug },
    description: row.description,
    material: row.material,
    price: row.price,
    comparePrice,
    discount: comparePrice && comparePrice > row.price ? Math.round(((comparePrice - row.price) / comparePrice) * 100) : 0,
    rating: Number(row.rating),
    reviewCount: row.review_count,
    sold: row.sold,
    isNew: row.is_new,
    isBestseller: row.is_bestseller,
    isFeatured: row.is_featured,
    isActive: row.is_active,
    images: row.images || [],
    colors: row.colors || [],
    sizes,
    inStock: sizes.some((s) => s.stock > 0),
    createdAt: row.created_at,
  };
}

export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export const ORDER_STATUS_LABELS = {
  pending: 'در انتظار تأیید',
  confirmed: 'تأیید شده',
  processing: 'در حال آماده‌سازی',
  shipped: 'ارسال شده',
  delivered: 'تحویل شده',
  cancelled: 'لغو شده',
};

export function mapOrder(row, items = []) {
  return {
    id: row.id,
    number: row.number,
    status: row.status,
    statusLabel: ORDER_STATUS_LABELS[row.status] || row.status,
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email,
    province: row.province,
    city: row.city,
    address: row.address,
    postalCode: row.postal_code,
    notes: row.notes,
    deliveryMethod: row.delivery_method,
    couponCode: row.coupon_code,
    subtotal: row.subtotal,
    discount: row.discount,
    shipping: row.shipping,
    total: row.total,
    trackingCode: row.tracking_code,
    createdAt: row.created_at,
    items: items.map((i) => ({
      id: i.id,
      productId: i.product_id,
      name: i.name,
      brand: i.brand,
      image: i.image,
      size: i.size,
      color: i.color,
      qty: i.qty,
      unitPrice: i.unit_price,
    })),
  };
}
