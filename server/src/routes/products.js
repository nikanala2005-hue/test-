import express from 'express';
import { q } from '../db.js';
import { ah, PRODUCT_SELECT, mapProduct } from '../serialize.js';

const router = express.Router();

const SORTS = {
  newest: 'p.created_at desc',
  popular: 'p.sold desc',
  'price-asc': 'p.price asc',
  'price-desc': 'p.price desc',
  discount: '(coalesce(p.compare_price, p.price) - p.price) desc',
  rating: 'p.rating desc',
};

router.get(
  '/',
  ah(async (req, res) => {
    const {
      category,
      brand,
      q: search,
      min,
      max,
      size,
      color,
      material,
      inStock,
      sale,
      sort = 'newest',
      page = '1',
      limit = '12',
      featured,
      bestseller,
      isNew,
    } = req.query;

    const where = ['p.is_active = true'];
    const params = [];
    const add = (sql, value) => {
      params.push(value);
      where.push(sql.replace('$?', `$${params.length}`));
    };

    if (category) add('c.slug = $?', category);
    if (brand) add('b.slug = $?', brand);
    if (search) {
      params.push(`%${search}%`);
      const p = `$${params.length}`;
      where.push(`(p.name ilike ${p} or b.name ilike ${p} or c.title ilike ${p} or p.description ilike ${p})`);
    }
    if (min) add('p.price >= $?', Number(min));
    if (max) add('p.price <= $?', Number(max));
    if (material) add('p.material = $?', material);
    if (size) {
      params.push(size);
      where.push(`exists (select 1 from product_sizes s where s.product_id = p.id and s.size = $${params.length})`);
    }
    if (color) {
      params.push(color);
      where.push(`exists (select 1 from product_colors co where co.product_id = p.id and co.name = $${params.length})`);
    }
    if (inStock === '1') {
      where.push('exists (select 1 from product_sizes s where s.product_id = p.id and s.stock > 0)');
    }
    if (sale === '1') where.push('p.compare_price is not null and p.compare_price > p.price');
    if (featured === '1') where.push('p.is_featured = true');
    if (bestseller === '1') where.push('p.is_bestseller = true');
    if (isNew === '1') where.push('p.is_new = true');

    const orderBy = SORTS[sort] || SORTS.newest;
    const perPage = Math.min(48, Math.max(1, Number(limit) || 12));
    const currentPage = Math.max(1, Number(page) || 1);
    const offset = (currentPage - 1) * perPage;

    const whereSql = `where ${where.join(' and ')}`;
    const countSql = `select count(*)::int as total from products p
      left join brands b on b.id = p.brand_id
      left join categories c on c.id = p.category_id ${whereSql}`;

    const [{ rows: countRows }, { rows }] = await Promise.all([
      q(countSql, params),
      q(`${PRODUCT_SELECT} ${whereSql} order by ${orderBy} limit ${perPage} offset ${offset}`, params),
    ]);

    const total = countRows[0].total;
    res.json({
      items: rows.map(mapProduct),
      total,
      page: currentPage,
      pages: Math.max(1, Math.ceil(total / perPage)),
      limit: perPage,
    });
  })
);

router.get(
  '/:slug',
  ah(async (req, res) => {
    const { rows } = await q(`${PRODUCT_SELECT} where p.slug = $1 and p.is_active = true`, [req.params.slug]);
    if (!rows[0]) return res.status(404).json({ error: 'محصول یافت نشد.' });
    const product = mapProduct(rows[0]);

    const [reviews, related] = await Promise.all([
      q('select id, author, rating, body, created_at from reviews where product_id = $1 order by created_at desc limit 12', [
        product.id,
      ]),
      q(
        `${PRODUCT_SELECT} where p.is_active = true and p.id <> $1 and p.category_id = (select category_id from products where id = $1)
         order by p.sold desc limit 4`,
        [product.id]
      ),
    ]);

    res.json({
      ...product,
      reviews: reviews.rows.map((r) => ({
        id: r.id,
        author: r.author,
        rating: r.rating,
        body: r.body,
        createdAt: r.created_at,
      })),
      related: related.rows.map(mapProduct),
    });
  })
);

export default router;
