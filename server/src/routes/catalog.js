import express from 'express';
import { q } from '../db.js';
import { ah } from '../serialize.js';
import { defaultContent } from '../defaults.js';

const router = express.Router();

router.get(
  '/categories',
  ah(async (_req, res) => {
    const { rows } = await q(
      `select c.id, c.slug, c.title, c.image,
        (select count(*)::int from products p where p.category_id = c.id and p.is_active) as count
       from categories c order by c.sort_order, c.id`
    );
    res.json(rows.map((r) => ({ id: r.id, slug: r.slug, title: r.title, image: r.image, count: r.count })));
  })
);

router.get(
  '/brands',
  ah(async (_req, res) => {
    const { rows } = await q(
      `select b.id, b.slug, b.name,
        (select count(*)::int from products p where p.brand_id = b.id and p.is_active) as count
       from brands b order by b.sort_order, b.id`
    );
    res.json(rows.map((r) => ({ id: r.id, slug: r.slug, name: r.name, count: r.count })));
  })
);

router.get(
  '/filters',
  ah(async (_req, res) => {
    const [brands, categories, sizes, colors, materials, price] = await Promise.all([
      q(`select b.slug, b.name, count(p.id)::int as count from brands b
         left join products p on p.brand_id = b.id and p.is_active group by b.id order by b.sort_order`),
      q(`select c.slug, c.title, count(p.id)::int as count from categories c
         left join products p on p.category_id = c.id and p.is_active group by c.id order by c.sort_order`),
      q(`select distinct s.size from product_sizes s join products p on p.id = s.product_id where p.is_active order by s.size`),
      q(`select distinct co.name, co.hex from product_colors co join products p on p.id = co.product_id where p.is_active order by co.name`),
      q(`select distinct material from products where is_active and material is not null order by material`),
      q('select min(price)::int as min, max(price)::int as max from products where is_active'),
    ]);

    res.json({
      brands: brands.rows,
      categories: categories.rows,
      sizes: sizes.rows.map((r) => r.size),
      colors: colors.rows,
      materials: materials.rows.map((r) => r.material),
      price: price.rows[0],
    });
  })
);

router.get(
  '/content',
  ah(async (_req, res) => {
    const { rows } = await q('select key, value from site_settings');
    const stored = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    res.json({ ...defaultContent, ...stored });
  })
);

export default router;
