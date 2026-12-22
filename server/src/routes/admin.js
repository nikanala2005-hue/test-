import express from 'express';
import { pool, q } from '../db.js';
import { ah, mapOrder, mapProduct, PRODUCT_SELECT, ORDER_STATUSES } from '../serialize.js';
import { requireAdmin } from '../auth.js';

const router = express.Router();
router.use(requireAdmin);

router.get(
  '/stats',
  ah(async (_req, res) => {
    const [totals, revenue, recent, series, top, lowStock] = await Promise.all([
      q(`select
          (select count(*)::int from orders) as orders,
          (select count(*)::int from orders where status = 'pending') as pending,
          (select count(*)::int from users where role = 'customer') as customers,
          (select count(*)::int from products where is_active) as products`),
      q(`select coalesce(sum(total),0)::int as revenue from orders where status <> 'cancelled'`),
      q(`select o.*, (select count(*)::int from order_items i where i.order_id = o.id) as item_count
         from orders o order by o.created_at desc limit 6`),
      q(`select to_char(d.day, 'YYYY-MM-DD') as day, coalesce(sum(o.total),0)::int as total
         from generate_series(current_date - interval '13 days', current_date, interval '1 day') d(day)
         left join orders o on date_trunc('day', o.created_at) = d.day and o.status <> 'cancelled'
         group by d.day order by d.day`),
      q(`select i.name, sum(i.qty)::int as qty, sum(i.qty * i.unit_price)::int as revenue
         from order_items i group by i.name order by qty desc limit 5`),
      q(`select p.id, p.name, coalesce(sum(s.stock),0)::int as stock
         from products p left join product_sizes s on s.product_id = p.id
         where p.is_active group by p.id having coalesce(sum(s.stock),0) <= 8 order by stock asc limit 6`),
    ]);

    res.json({
      revenue: revenue.rows[0].revenue,
      orders: totals.rows[0].orders,
      pending: totals.rows[0].pending,
      customers: totals.rows[0].customers,
      products: totals.rows[0].products,
      recentOrders: recent.rows.map((r) => ({ ...mapOrder(r), itemCount: r.item_count })),
      salesSeries: series.rows,
      topProducts: top.rows,
      lowStock: lowStock.rows,
    });
  })
);

router.get(
  '/products',
  ah(async (req, res) => {
    const search = String(req.query.q || '').trim();
    const params = [];
    let where = 'where 1 = 1';
    if (search) {
      params.push(`%${search}%`);
      where += ` and (p.name ilike $1 or p.slug ilike $1)`;
    }
    const { rows } = await q(`${PRODUCT_SELECT} ${where} order by p.created_at desc limit 200`, params);
    res.json(rows.map(mapProduct));
  })
);

router.get(
  '/products/:id',
  ah(async (req, res) => {
    const { rows } = await q(`${PRODUCT_SELECT} where p.id = $1`, [Number(req.params.id)]);
    if (!rows[0]) return res.status(404).json({ error: 'محصول یافت نشد.' });
    res.json(mapProduct(rows[0]));
  })
);

async function saveProduct(body, id) {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const values = [
      String(body.name || '').trim(),
      String(body.slug || '').trim() || `product-${Date.now()}`,
      body.brandId ? Number(body.brandId) : null,
      body.categoryId ? Number(body.categoryId) : null,
      body.description || null,
      body.material || null,
      Number(body.price) || 0,
      body.comparePrice ? Number(body.comparePrice) : null,
      Boolean(body.isNew),
      Boolean(body.isBestseller),
      Boolean(body.isFeatured),
      body.isActive === false ? false : true,
    ];
    if (!values[0]) throw new Error('نام محصول الزامی است.');
    if (values[6] <= 0) throw new Error('قیمت محصول باید بیشتر از صفر باشد.');

    let productId = id;
    if (id) {
      await client.query(
        `update products set name=$1, slug=$2, brand_id=$3, category_id=$4, description=$5, material=$6,
          price=$7, compare_price=$8, is_new=$9, is_bestseller=$10, is_featured=$11, is_active=$12 where id=$13`,
        [...values, id]
      );
    } else {
      const inserted = await client.query(
        `insert into products (name, slug, brand_id, category_id, description, material, price, compare_price,
          is_new, is_bestseller, is_featured, is_active) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,
        values
      );
      productId = inserted.rows[0].id;
    }

    if (Array.isArray(body.images)) {
      await client.query('delete from product_images where product_id = $1', [productId]);
      let i = 0;
      for (const url of body.images.filter(Boolean)) {
        await client.query('insert into product_images (product_id, url, sort_order) values ($1,$2,$3)', [
          productId,
          url,
          i++,
        ]);
      }
    }
    if (Array.isArray(body.colors)) {
      await client.query('delete from product_colors where product_id = $1', [productId]);
      for (const c of body.colors.filter((c) => c && c.name)) {
        await client.query('insert into product_colors (product_id, name, hex) values ($1,$2,$3)', [
          productId,
          c.name,
          c.hex || '#111111',
        ]);
      }
    }
    if (Array.isArray(body.sizes)) {
      await client.query('delete from product_sizes where product_id = $1', [productId]);
      for (const s of body.sizes.filter((s) => s && s.size)) {
        await client.query('insert into product_sizes (product_id, size, stock) values ($1,$2,$3)', [
          productId,
          String(s.size),
          Number(s.stock) || 0,
        ]);
      }
    }

    await client.query('commit');
    return productId;
  } catch (err) {
    await client.query('rollback');
    throw err;
  } finally {
    client.release();
  }
}

router.post(
  '/products',
  ah(async (req, res) => {
    const id = await saveProduct(req.body);
    const { rows } = await q(`${PRODUCT_SELECT} where p.id = $1`, [id]);
    res.json(mapProduct(rows[0]));
  })
);

router.put(
  '/products/:id',
  ah(async (req, res) => {
    const id = await saveProduct(req.body, Number(req.params.id));
    const { rows } = await q(`${PRODUCT_SELECT} where p.id = $1`, [id]);
    res.json(mapProduct(rows[0]));
  })
);

router.delete(
  '/products/:id',
  ah(async (req, res) => {
    await q('delete from products where id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  })
);

router.get(
  '/orders',
  ah(async (req, res) => {
    const params = [];
    const where = ['1 = 1'];
    if (req.query.status && ORDER_STATUSES.includes(String(req.query.status))) {
      params.push(req.query.status);
      where.push(`status = $${params.length}`);
    }
    if (req.query.q) {
      params.push(`%${req.query.q}%`);
      where.push(`(full_name ilike $${params.length} or number ilike $${params.length} or phone ilike $${params.length})`);
    }
    const { rows } = await q(`select * from orders where ${where.join(' and ')} order by created_at desc limit 200`, params);
    const items = await q('select * from order_items where order_id = any($1::int[])', [rows.map((r) => r.id)]);
    res.json(rows.map((o) => mapOrder(o, items.rows.filter((i) => i.order_id === o.id))));
  })
);

router.put(
  '/orders/:id',
  ah(async (req, res) => {
    const status = String(req.body.status || '');
    if (status && !ORDER_STATUSES.includes(status)) return res.status(400).json({ error: 'وضعیت نامعتبر است.' });
    const tracking = req.body.trackingCode ? String(req.body.trackingCode) : null;
    const { rows } = await q(
      `update orders set status = coalesce(nullif($1,''), status),
        tracking_code = coalesce($2, tracking_code),
        payment_status = case when $1 = 'delivered' then 'paid' else payment_status end
       where id = $3 returning *`,
      [status, tracking, Number(req.params.id)]
    );
    if (!rows[0]) return res.status(404).json({ error: 'سفارش یافت نشد.' });
    const items = await q('select * from order_items where order_id = $1', [rows[0].id]);
    res.json(mapOrder(rows[0], items.rows));
  })
);

router.get(
  '/customers',
  ah(async (_req, res) => {
    const { rows } = await q(
      `select u.id, u.name, u.email, u.phone, u.role, u.created_at,
        (select count(*)::int from orders o where o.user_id = u.id) as orders,
        (select coalesce(sum(o.total),0)::int from orders o where o.user_id = u.id and o.status <> 'cancelled') as spent
       from users u order by u.created_at desc`
    );
    res.json(rows);
  })
);

router.get(
  '/customers/:id',
  ah(async (req, res) => {
    const { rows } = await q('select id, name, email, phone, role, created_at from users where id = $1', [
      Number(req.params.id),
    ]);
    if (!rows[0]) return res.status(404).json({ error: 'کاربر یافت نشد.' });
    const orders = await q('select * from orders where user_id = $1 order by created_at desc', [rows[0].id]);
    res.json({ customer: rows[0], orders: orders.rows.map((o) => mapOrder(o)) });
  })
);

router.get(
  '/coupons',
  ah(async (_req, res) => {
    const { rows } = await q('select * from coupons order by created_at desc');
    res.json(rows);
  })
);

router.post(
  '/coupons',
  ah(async (req, res) => {
    const code = String(req.body.code || '').trim().toUpperCase();
    const kind = req.body.kind === 'fixed' ? 'fixed' : 'percent';
    const value = Number(req.body.value) || 0;
    if (!code || value <= 0) return res.status(400).json({ error: 'کد و مقدار تخفیف را وارد کنید.' });
    if (kind === 'percent' && value > 90) return res.status(400).json({ error: 'درصد تخفیف نمی‌تواند بیشتر از ۹۰ باشد.' });
    try {
      const { rows } = await q(
        'insert into coupons (code, kind, value, min_subtotal, active) values ($1,$2,$3,$4,$5) returning *',
        [code, kind, value, Number(req.body.minSubtotal) || 0, req.body.active !== false]
      );
      res.json(rows[0]);
    } catch {
      res.status(409).json({ error: 'این کد تخفیف قبلاً ثبت شده است.' });
    }
  })
);

router.put(
  '/coupons/:id',
  ah(async (req, res) => {
    const { rows } = await q(
      'update coupons set active = coalesce($1, active) where id = $2 returning *',
      [typeof req.body.active === 'boolean' ? req.body.active : null, Number(req.params.id)]
    );
    res.json(rows[0]);
  })
);

router.delete(
  '/coupons/:id',
  ah(async (req, res) => {
    await q('delete from coupons where id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  })
);

router.get(
  '/newsletter',
  ah(async (_req, res) => {
    const { rows } = await q('select * from newsletter_subscribers order by created_at desc limit 500');
    res.json(rows);
  })
);

router.get(
  '/settings',
  ah(async (_req, res) => {
    const { rows } = await q('select key, value from site_settings');
    res.json(Object.fromEntries(rows.map((r) => [r.key, r.value])));
  })
);

router.put(
  '/settings',
  ah(async (req, res) => {
    const entries = Object.entries(req.body || {});
    if (!entries.length) return res.status(400).json({ error: 'تغییری برای ذخیره وجود ندارد.' });
    for (const [key, value] of entries) {
      await q(
        `insert into site_settings (key, value, updated_at) values ($1,$2, now())
         on conflict (key) do update set value = excluded.value, updated_at = now()`,
        [key, JSON.stringify(value)]
      );
    }
    const { rows } = await q('select key, value from site_settings');
    res.json(Object.fromEntries(rows.map((r) => [r.key, r.value])));
  })
);

export default router;
