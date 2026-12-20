import express from 'express';
import { q } from '../db.js';
import { ah, requireAuth } from '../auth.js';

const router = express.Router();

export const mapProduct = (r) => {
  const price = Number(r.price);
  const comparePrice = r.compare_price == null ? null : Number(r.compare_price);
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    sku: r.sku,
    price,
    comparePrice,
    discountPercent: comparePrice && comparePrice > price ? Math.round(((comparePrice - price) / comparePrice) * 100) : 0,
    stock: r.stock,
    inStock: r.stock > 0,
    rating: Number(r.rating),
    reviewCount: r.review_count,
    image: r.image,
    gallery: r.gallery || [],
    shortDesc: r.short_desc,
    description: r.description,
    specs: r.specs || [],
    badges: r.badges || [],
    isFeatured: r.is_featured,
    soldCount: r.sold_count,
    isActive: r.is_active,
    createdAt: r.created_at,
    brand: r.brand_id ? { id: r.brand_id, name: r.brand_name, slug: r.brand_slug } : null,
    category: r.category_id ? { id: r.category_id, name: r.category_name, slug: r.category_slug } : null,
  };
};

const SELECT_PRODUCT = `
  SELECT p.*, b.name AS brand_name, b.slug AS brand_slug, c.name AS category_name, c.slug AS category_slug
    FROM products p
    LEFT JOIN brands b ON b.id = p.brand_id
    LEFT JOIN categories c ON c.id = p.category_id`;

const SORTS = {
  newest: 'p.created_at DESC, p.id DESC',
  price_asc: 'p.price ASC',
  price_desc: 'p.price DESC',
  popular: 'p.sold_count DESC, p.review_count DESC',
  rating: 'p.rating DESC, p.review_count DESC',
  discount: '(COALESCE(p.compare_price, 0) - p.price) DESC',
  relevance: 'p.is_featured DESC, p.sold_count DESC, p.id ASC',
};

router.get(
  '/products',
  ah(async (req, res) => {
    const params = [];
    const ph = (v) => {
      params.push(v);
      return `$${params.length}`;
    };
    const where = ['p.is_active'];

    const search = String(req.query.search || '').trim();
    if (search) {
      const like = ph(`%${search}%`);
      where.push(`(p.name ILIKE ${like} OR p.sku ILIKE ${like} OR p.short_desc ILIKE ${like}
                   OR b.name ILIKE ${like} OR c.name ILIKE ${like})`);
    }
    if (req.query.category) where.push(`c.slug = ${ph(String(req.query.category))}`);
    if (req.query.brand) {
      const list = String(req.query.brand).split(',').filter(Boolean);
      if (list.length) where.push(`b.slug = ANY(${ph(list)})`);
    }
    if (req.query.vehicle) {
      const [make, model] = String(req.query.vehicle).split('|');
      if (make && model) {
        where.push(`EXISTS (SELECT 1 FROM product_vehicles pv JOIN vehicles v ON v.id = pv.vehicle_id
                    WHERE pv.product_id = p.id AND v.make = ${ph(make)} AND v.model = ${ph(model)})`);
      }
    }
    if (req.query.year) {
      const year = Number(req.query.year);
      if (Number.isFinite(year)) {
        where.push(`EXISTS (SELECT 1 FROM product_vehicles pv JOIN vehicles v ON v.id = pv.vehicle_id
                    WHERE pv.product_id = p.id AND ${ph(year)} BETWEEN v.year_from AND v.year_to)`);
      }
    }
    if (req.query.minPrice) where.push(`p.price >= ${ph(Number(req.query.minPrice))}`);
    if (req.query.maxPrice) where.push(`p.price <= ${ph(Number(req.query.maxPrice))}`);
    if (req.query.inStock === '1') where.push('p.stock > 0');
    if (req.query.rating) where.push(`p.rating >= ${ph(Number(req.query.rating))}`);
    if (req.query.featured === '1') where.push('p.is_featured');
    if (req.query.discounted === '1') where.push('p.compare_price IS NOT NULL AND p.compare_price > p.price');
    if (req.query.isNew === '1') where.push("p.created_at > now() - interval '90 days'");

    const sort = SORTS[req.query.sort] || SORTS.relevance;
    const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 48);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const whereSql = `WHERE ${where.join(' AND ')}`;
    const countSql = `SELECT count(*)::int AS n FROM products p
                        LEFT JOIN brands b ON b.id = p.brand_id
                        LEFT JOIN categories c ON c.id = p.category_id ${whereSql}`;
    const { rows: countRows } = await q(countSql, params);
    const total = countRows[0].n;

    const { rows } = await q(
      `${SELECT_PRODUCT} ${whereSql} ORDER BY ${sort} LIMIT ${ph(limit)} OFFSET ${ph((page - 1) * limit)}`,
      params
    );

    res.json({
      items: rows.map(mapProduct),
      total,
      page,
      pages: Math.max(Math.ceil(total / limit), 1),
      limit,
    });
  })
);

router.get(
  '/products/suggest',
  ah(async (req, res) => {
    const term = String(req.query.q || '').trim();
    if (term.length < 2) return res.json({ items: [] });
    const like = `%${term}%`;
    const { rows } = await q(
      `SELECT p.id, p.slug, p.name, p.sku, p.image, p.price, p.compare_price, p.stock,
              b.name AS brand_name, c.name AS category_name
         FROM products p
         LEFT JOIN brands b ON b.id = p.brand_id
         LEFT JOIN categories c ON c.id = p.category_id
        WHERE p.is_active AND (p.name ILIKE $1 OR p.sku ILIKE $1 OR b.name ILIKE $1 OR c.name ILIKE $1)
        ORDER BY (p.name ILIKE $2) DESC, p.sold_count DESC
        LIMIT 6`,
      [like, `${term}%`]
    );
    res.json({
      items: rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        sku: r.sku,
        image: r.image,
        price: Number(r.price),
        comparePrice: r.compare_price == null ? null : Number(r.compare_price),
        inStock: r.stock > 0,
        brand: r.brand_name,
        category: r.category_name,
      })),
    });
  })
);

router.get(
  '/products/:slug',
  ah(async (req, res) => {
    const { rows } = await q(`${SELECT_PRODUCT} WHERE p.slug = $1 AND p.is_active`, [String(req.params.slug)]);
    if (!rows[0]) return res.status(404).json({ error: 'محصول یافت نشد.' });
    const product = mapProduct(rows[0]);

    const [vehicles, reviews, related] = await Promise.all([
      q(
        `SELECT v.id, v.make, v.model, v.year_from, v.year_to
           FROM product_vehicles pv JOIN vehicles v ON v.id = pv.vehicle_id
          WHERE pv.product_id = $1 ORDER BY v.make, v.model`,
        [product.id]
      ),
      q(
        `SELECT id, author_name, rating, title, comment, created_at
           FROM reviews WHERE product_id = $1 AND status = 'approved'
          ORDER BY created_at DESC LIMIT 20`,
        [product.id]
      ),
      q(
        `${SELECT_PRODUCT} WHERE p.is_active AND p.id <> $1
            AND (p.category_id = $2 OR p.brand_id = $3)
          ORDER BY (p.category_id = $2) DESC, p.sold_count DESC LIMIT 4`,
        [product.id, rows[0].category_id, rows[0].brand_id]
      ),
    ]);

    res.json({
      ...product,
      vehicles: vehicles.rows.map((v) => ({
        id: v.id,
        make: v.make,
        model: v.model,
        yearFrom: v.year_from,
        yearTo: v.year_to,
      })),
      reviews: reviews.rows,
      related: related.rows.map(mapProduct),
    });
  })
);

router.post(
  '/products/:id/reviews',
  requireAuth,
  ah(async (req, res) => {
    const { rating, title, comment } = req.body || {};
    const score = Number(rating);
    if (!(score >= 1 && score <= 5)) return res.status(400).json({ error: 'امتیاز باید بین ۱ تا ۵ باشد.' });
    if (!comment || String(comment).trim().length < 10)
      return res.status(400).json({ error: 'متن نظر باید حداقل ۱۰ کاراکتر باشد.' });
    const { rows: prod } = await q('SELECT id FROM products WHERE id = $1', [Number(req.params.id)]);
    if (!prod[0]) return res.status(404).json({ error: 'محصول یافت نشد.' });

    const author = `${req.user.first_name} ${req.user.last_name}`.trim();
    await q(
      `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [prod[0].id, req.user.id, author, score, title || null, String(comment).trim()]
    );
    res.status(201).json({ ok: true, message: 'نظر شما ثبت شد و پس از تأیید مدیر نمایش داده می‌شود.' });
  })
);

router.get(
  '/categories',
  ah(async (_req, res) => {
    const { rows } = await q(
      `SELECT c.id, c.slug, c.name, c.description, c.image, c.sort_order,
              count(p.id)::int AS product_count
         FROM categories c
         LEFT JOIN products p ON p.category_id = c.id AND p.is_active
        WHERE c.is_active
        GROUP BY c.id ORDER BY c.sort_order, c.id`
    );
    res.json({
      items: rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        description: r.description,
        image: r.image,
        productCount: r.product_count,
      })),
    });
  })
);

router.get(
  '/brands',
  ah(async (_req, res) => {
    const { rows } = await q(
      `SELECT b.id, b.slug, b.name, b.logo_text, b.description, b.country,
              count(p.id)::int AS product_count
         FROM brands b
         LEFT JOIN products p ON p.brand_id = b.id AND p.is_active
        WHERE b.is_active
        GROUP BY b.id ORDER BY b.name`
    );
    res.json({
      items: rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        logoText: r.logo_text || r.name,
        description: r.description,
        country: r.country,
        productCount: r.product_count,
      })),
    });
  })
);

router.get(
  '/vehicles',
  ah(async (_req, res) => {
    const { rows } = await q('SELECT make, model, year_from, year_to FROM vehicles ORDER BY make, model, year_from');
    const map = new Map();
    for (const r of rows) {
      if (!map.has(r.make)) map.set(r.make, new Map());
      const models = map.get(r.make);
      if (!models.has(r.model)) models.set(r.model, { id: r.id, model: r.model, yearFrom: r.year_from, yearTo: r.year_to });
      else {
        const m = models.get(r.model);
        m.yearFrom = Math.min(m.yearFrom, r.year_from);
        m.yearTo = Math.max(m.yearTo, r.year_to);
      }
    }
    res.json({
      items: [...map.entries()].map(([make, models]) => ({ make, models: [...models.values()] })),
    });
  })
);

router.get(
  '/banners',
  ah(async (_req, res) => {
    const { rows } = await q(
      'SELECT id, title, subtitle, text, image, cta_label, cta_link, position FROM banners WHERE is_active ORDER BY sort_order, id'
    );
    res.json({
      items: rows.map((r) => ({
        id: r.id,
        title: r.title,
        subtitle: r.subtitle,
        text: r.text,
        image: r.image,
        ctaLabel: r.cta_label,
        ctaLink: r.cta_link,
        position: r.position,
      })),
    });
  })
);

router.get(
  '/reviews',
  ah(async (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 6, 1), 24);
    const { rows } = await q(
      `SELECT r.id, r.author_name, r.rating, r.title, r.comment, r.created_at,
              p.name AS product_name, p.slug AS product_slug
         FROM reviews r JOIN products p ON p.id = r.product_id
        WHERE r.status = 'approved'
        ORDER BY r.created_at DESC LIMIT $1`,
      [limit]
    );
    res.json({ items: rows });
  })
);

router.get(
  '/settings',
  ah(async (_req, res) => {
    const { rows } = await q('SELECT key, value FROM settings');
    res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
  })
);

export default router;
