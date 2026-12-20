import express from 'express';
import crypto from 'node:crypto';
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { q } from '../db.js';
import { ah, requireAdmin, slugify } from '../auth.js';
import { mapProduct } from './catalog.js';

const router = express.Router();
router.use(requireAdmin);

const SELECT_ADMIN_PRODUCT = `
  SELECT p.*, b.name AS brand_name, b.slug AS brand_slug, c.name AS category_name, c.slug AS category_slug
    FROM products p
    LEFT JOIN brands b ON b.id = p.brand_id
    LEFT JOIN categories c ON c.id = p.category_id`;

const num = (v, fallback = 0) => {
  const n = Number(String(v ?? '').replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : fallback;
};

// --- dashboard -------------------------------------------------------------
router.get(
  '/stats',
  ah(async (_req, res) => {
    const [totals, chart, recent, top] = await Promise.all([
      q(`SELECT
          (SELECT count(*)::int FROM orders) AS orders_total,
          (SELECT count(*)::int FROM orders WHERE status = 'pending') AS orders_pending,
          (SELECT count(*)::int FROM orders WHERE status = 'processing') AS orders_processing,
          (SELECT count(*)::int FROM orders WHERE status = 'shipped') AS orders_shipped,
          (SELECT COALESCE(sum(total), 0)::bigint FROM orders
            WHERE payment_status = 'paid' AND status <> 'cancelled') AS revenue_total,
          (SELECT COALESCE(sum(total), 0)::bigint FROM orders
            WHERE payment_status = 'paid' AND status <> 'cancelled'
              AND created_at >= date_trunc('day', now())) AS revenue_today,
          (SELECT COALESCE(sum(total), 0)::bigint FROM orders
            WHERE payment_status = 'paid' AND status <> 'cancelled'
              AND created_at >= date_trunc('month', now())) AS revenue_month,
          (SELECT count(*)::int FROM users WHERE role = 'customer') AS customers,
          (SELECT count(*)::int FROM products WHERE is_active) AS products_total,
          (SELECT count(*)::int FROM products WHERE stock = 0) AS products_out,
          (SELECT count(*)::int FROM reviews WHERE status = 'pending') AS reviews_pending,
          (SELECT count(*)::int FROM newsletter_subscribers) AS subscribers,
          (SELECT count(*)::int FROM messages WHERE is_read = false) AS unread_messages`),
      q(`SELECT to_char(d, 'YYYY-MM-DD') AS day,
               COALESCE(sum(o.total) FILTER (WHERE o.payment_status = 'paid' AND o.status <> 'cancelled'), 0)::bigint AS revenue,
               count(o.id)::int AS orders
          FROM generate_series(current_date - interval '13 days', current_date, interval '1 day') d
          LEFT JOIN orders o ON o.created_at >= d AND o.created_at < d + interval '1 day'
         GROUP BY d ORDER BY d`),
      q(`SELECT o.id, o.order_number, o.first_name, o.last_name, o.total, o.status, o.payment_status, o.created_at
           FROM orders o ORDER BY o.created_at DESC LIMIT 6`),
      q(`SELECT p.id, p.name, p.image, p.price, p.sold_count, p.stock
           FROM products p ORDER BY p.sold_count DESC LIMIT 5`),
    ]);

    res.json({
      ...totals.rows[0],
      revenue_total: Number(totals.rows[0].revenue_total),
      revenue_today: Number(totals.rows[0].revenue_today),
      revenue_month: Number(totals.rows[0].revenue_month),
      chart: chart.rows.map((r) => ({ day: r.day, revenue: Number(r.revenue), orders: r.orders })),
      recentOrders: recent.rows,
      topProducts: top.rows.map((r) => ({ ...r, price: Number(r.price) })),
    });
  })
);

// --- products --------------------------------------------------------------
router.get(
  '/products',
  ah(async (req, res) => {
    const params = [];
    const where = [];
    if (req.query.search) {
      params.push(`%${req.query.search}%`);
      where.push(`(p.name ILIKE $${params.length} OR p.sku ILIKE $${params.length})`);
    }
    if (req.query.category) {
      params.push(Number(req.query.category));
      where.push(`p.category_id = $${params.length}`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const { rows } = await q(`${SELECT_ADMIN_PRODUCT} ${whereSql} ORDER BY p.id DESC`, params);
    res.json({ items: rows.map(mapProduct) });
  })
);

router.post(
  '/products',
  ah(async (req, res) => {
    const b = req.body || {};
    if (!b.name || !b.sku) return res.status(400).json({ error: 'نام و کد محصول الزامی است.' });
    const slug = slugify(b.slug || b.name) || slugify(b.sku);
    const { rows } = await q(
      `INSERT INTO products (slug, name, sku, brand_id, category_id, price, compare_price, stock, image,
         gallery, short_desc, description, specs, badges, is_featured, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING id`,
      [
        slug,
        b.name,
        b.sku,
        b.brandId ? Number(b.brandId) : null,
        b.categoryId ? Number(b.categoryId) : null,
        num(b.price),
        b.comparePrice ? num(b.comparePrice) : null,
        num(b.stock),
        b.image || null,
        JSON.stringify(b.gallery?.length ? b.gallery : b.image ? [b.image] : []),
        b.shortDesc || null,
        b.description || null,
        JSON.stringify(b.specs || []),
        JSON.stringify(b.badges || []),
        !!b.isFeatured,
        b.isActive !== false,
      ]
    );
    if (Array.isArray(b.vehicleIds) && b.vehicleIds.length) {
      for (const vid of b.vehicleIds) {
        await q('INSERT INTO product_vehicles (product_id, vehicle_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [
          rows[0].id,
          Number(vid),
        ]);
      }
    }
    const { rows: created } = await q(`${SELECT_ADMIN_PRODUCT} WHERE p.id = $1`, [rows[0].id]);
    res.status(201).json({ product: mapProduct(created[0]) });
  })
);

router.patch(
  '/products/:id',
  ah(async (req, res) => {
    const id = Number(req.params.id);
    const b = req.body || {};
    const map = {
      name: 'name',
      sku: 'sku',
      image: 'image',
      shortDesc: 'short_desc',
      description: 'description',
    };
    const sets = [];
    const params = [];
    const set = (column, value) => {
      params.push(value);
      sets.push(`${column} = $${params.length}`);
    };
    for (const [key, column] of Object.entries(map)) {
      if (b[key] !== undefined) set(column, b[key]);
    }
    if (b.slug !== undefined) set('slug', slugify(b.slug));
    if (b.brandId !== undefined) set('brand_id', b.brandId ? Number(b.brandId) : null);
    if (b.categoryId !== undefined) set('category_id', b.categoryId ? Number(b.categoryId) : null);
    if (b.price !== undefined) set('price', num(b.price));
    if (b.comparePrice !== undefined) set('compare_price', b.comparePrice ? num(b.comparePrice) : null);
    if (b.stock !== undefined) set('stock', num(b.stock));
    if (b.isFeatured !== undefined) set('is_featured', !!b.isFeatured);
    if (b.isActive !== undefined) set('is_active', !!b.isActive);
    if (b.specs !== undefined) set('specs', JSON.stringify(b.specs || []));
    if (b.badges !== undefined) set('badges', JSON.stringify(b.badges || []));
    if (b.gallery !== undefined) set('gallery', JSON.stringify(b.gallery || []));
    if (!sets.length) return res.status(400).json({ error: 'تغییری ارسال نشده است.' });
    params.push(id);
    await q(`UPDATE products SET ${sets.join(', ')} WHERE id = $${params.length}`, params);
    if (Array.isArray(b.vehicleIds)) {
      await q('DELETE FROM product_vehicles WHERE product_id = $1', [id]);
      for (const vid of b.vehicleIds) {
        await q('INSERT INTO product_vehicles (product_id, vehicle_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [
          id,
          Number(vid),
        ]);
      }
    }
    const { rows } = await q(`${SELECT_ADMIN_PRODUCT} WHERE p.id = $1`, [id]);
    res.json({ product: rows[0] ? mapProduct(rows[0]) : null });
  })
);

router.delete(
  '/products/:id',
  ah(async (req, res) => {
    await q('DELETE FROM products WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  })
);

// --- orders ----------------------------------------------------------------
router.get(
  '/orders',
  ah(async (req, res) => {
    const params = [];
    const where = [];
    if (req.query.status) {
      params.push(String(req.query.status));
      where.push(`o.status = $${params.length}`);
    }
    if (req.query.search) {
      params.push(`%${req.query.search}%`);
      where.push(`(o.order_number ILIKE $${params.length} OR o.phone ILIKE $${params.length}
                   OR (o.first_name || ' ' || o.last_name) ILIKE $${params.length})`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const { rows } = await q(
      `SELECT o.*, count(oi.id)::int AS item_count
         FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id
         ${whereSql} GROUP BY o.id ORDER BY o.created_at DESC LIMIT 200`,
      params
    );
    res.json({
      items: rows.map((r) => ({
        id: r.id,
        orderNumber: r.order_number,
        customerName: `${r.first_name} ${r.last_name}`,
        phone: r.phone,
        city: r.city,
        province: r.province,
        total: Number(r.total),
        status: r.status,
        paymentStatus: r.payment_status,
        paymentMethod: r.payment_method,
        itemCount: r.item_count,
        trackingCode: r.tracking_code,
        createdAt: r.created_at,
      })),
    });
  })
);

router.get(
  '/orders/:id',
  ah(async (req, res) => {
    const { rows } = await q('SELECT * FROM orders WHERE id = $1', [Number(req.params.id)]);
    if (!rows[0]) return res.status(404).json({ error: 'سفارش یافت نشد.' });
    const { rows: items } = await q('SELECT * FROM order_items WHERE order_id = $1 ORDER BY id', [rows[0].id]);
    res.json({ order: { ...rows[0], items } });
  })
);

router.patch(
  '/orders/:id',
  ah(async (req, res) => {
    const { status, paymentStatus, trackingCode } = req.body || {};
    const allowedStatus = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    const allowedPayment = ['unpaid', 'paid', 'refunded'];
    const sets = [];
    const params = [];
    const set = (col, val) => {
      params.push(val);
      sets.push(`${col} = $${params.length}`);
    };
    if (status !== undefined) {
      if (!allowedStatus.includes(status)) return res.status(400).json({ error: 'وضعیت نامعتبر است.' });
      set('status', status);
    }
    if (paymentStatus !== undefined) {
      if (!allowedPayment.includes(paymentStatus)) return res.status(400).json({ error: 'وضعیت پرداخت نامعتبر است.' });
      set('payment_status', paymentStatus);
    }
    if (trackingCode !== undefined) set('tracking_code', trackingCode || null);
    if (!sets.length) return res.status(400).json({ error: 'تغییری ارسال نشده است.' });
    params.push(Number(req.params.id));
    const { rows } = await q(
      `UPDATE orders SET ${sets.join(', ')}, updated_at = now() WHERE id = $${params.length} RETURNING *`,
      params
    );
    res.json({ order: rows[0] });
  })
);

// --- customers -------------------------------------------------------------
router.get(
  '/customers',
  ah(async (_req, res) => {
    const { rows } = await q(
      `SELECT u.id, u.first_name, u.last_name, u.email, u.phone, u.role, u.is_active, u.created_at,
              count(o.id)::int AS orders_count,
              COALESCE(sum(o.total) FILTER (WHERE o.payment_status = 'paid' AND o.status <> 'cancelled'), 0)::bigint AS spent
         FROM users u LEFT JOIN orders o ON o.user_id = u.id
        GROUP BY u.id ORDER BY u.created_at DESC`
    );
    res.json({ items: rows.map((r) => ({ ...r, spent: Number(r.spent) })) });
  })
);

router.get(
  '/customers/:id',
  ah(async (req, res) => {
    const { rows } = await q('SELECT id, first_name, last_name, email, phone, role, is_active, created_at FROM users WHERE id = $1', [
      req.params.id,
    ]);
    if (!rows[0]) return res.status(404).json({ error: 'کاربر یافت نشد.' });
    const { rows: orders } = await q(
      'SELECT id, order_number, total, status, payment_status, created_at FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
      [req.params.id]
    );
    res.json({ customer: rows[0], orders });
  })
);

router.patch(
  '/customers/:id',
  ah(async (req, res) => {
    const { isActive } = req.body || {};
    if (typeof isActive !== 'boolean') return res.status(400).json({ error: 'وضعیت نامعتبر است.' });
    if (req.params.id === req.user.id) return res.status(400).json({ error: 'حساب خودتان را نمی‌توانید غیرفعال کنید.' });
    await q('UPDATE users SET is_active = $1 WHERE id = $2', [isActive, req.params.id]);
    res.json({ ok: true });
  })
);

// --- categories & brands ---------------------------------------------------
router.get(
  '/categories',
  ah(async (_req, res) => {
    const { rows } = await q(
      `SELECT c.*, count(p.id)::int AS product_count FROM categories c
         LEFT JOIN products p ON p.category_id = c.id GROUP BY c.id ORDER BY c.sort_order, c.id`
    );
    res.json({ items: rows });
  })
);

router.post(
  '/categories',
  ah(async (req, res) => {
    const b = req.body || {};
    if (!b.name) return res.status(400).json({ error: 'نام دسته‌بندی الزامی است.' });
    const { rows } = await q(
      `INSERT INTO categories (slug, name, description, image, sort_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [slugify(b.slug || b.name), b.name, b.description || null, b.image || null, num(b.sortOrder, 99), b.isActive !== false]
    );
    res.status(201).json({ item: rows[0] });
  })
);

router.patch(
  '/categories/:id',
  ah(async (req, res) => {
    const b = req.body || {};
    const { rows } = await q(
      `UPDATE categories SET name = COALESCE($1, name), description = COALESCE($2, description),
         image = COALESCE($3, image), sort_order = COALESCE($4, sort_order),
         is_active = COALESCE($5, is_active) WHERE id = $6 RETURNING *`,
      [b.name ?? null, b.description ?? null, b.image ?? null, b.sortOrder ?? null, b.isActive ?? null, Number(req.params.id)]
    );
    res.json({ item: rows[0] });
  })
);

router.delete(
  '/categories/:id',
  ah(async (req, res) => {
    await q('DELETE FROM categories WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  })
);

router.get(
  '/brands',
  ah(async (_req, res) => {
    const { rows } = await q(
      `SELECT b.*, count(p.id)::int AS product_count FROM brands b
         LEFT JOIN products p ON p.brand_id = b.id GROUP BY b.id ORDER BY b.name`
    );
    res.json({ items: rows });
  })
);

router.post(
  '/brands',
  ah(async (req, res) => {
    const b = req.body || {};
    if (!b.name) return res.status(400).json({ error: 'نام برند الزامی است.' });
    const { rows } = await q(
      `INSERT INTO brands (slug, name, logo_text, description, country, is_active)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [slugify(b.slug || b.name), b.name, b.logoText || b.name, b.description || null, b.country || null, b.isActive !== false]
    );
    res.status(201).json({ item: rows[0] });
  })
);

router.patch(
  '/brands/:id',
  ah(async (req, res) => {
    const b = req.body || {};
    const { rows } = await q(
      `UPDATE brands SET name = COALESCE($1, name), description = COALESCE($2, description),
         country = COALESCE($3, country), is_active = COALESCE($4, is_active)
       WHERE id = $5 RETURNING *`,
      [b.name ?? null, b.description ?? null, b.country ?? null, b.isActive ?? null, Number(req.params.id)]
    );
    res.json({ item: rows[0] });
  })
);

router.delete(
  '/brands/:id',
  ah(async (req, res) => {
    await q('DELETE FROM brands WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  })
);

// --- coupons ---------------------------------------------------------------
router.get(
  '/coupons',
  ah(async (_req, res) => {
    const { rows } = await q('SELECT * FROM coupons ORDER BY id DESC');
    res.json({ items: rows });
  })
);

router.post(
  '/coupons',
  ah(async (req, res) => {
    const b = req.body || {};
    if (!b.code) return res.status(400).json({ error: 'کد تخفیف الزامی است.' });
    const { rows } = await q(
      `INSERT INTO coupons (code, type, value, min_subtotal, max_discount, is_active, expires_at, usage_limit)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [
        String(b.code).trim().toUpperCase(),
        b.type === 'fixed' ? 'fixed' : 'percent',
        num(b.value),
        num(b.minSubtotal),
        b.maxDiscount ? num(b.maxDiscount) : null,
        b.isActive !== false,
        b.expiresAt || null,
        b.usageLimit ? num(b.usageLimit) : null,
      ]
    );
    res.status(201).json({ item: rows[0] });
  })
);

router.patch(
  '/coupons/:id',
  ah(async (req, res) => {
    const b = req.body || {};
    const { rows } = await q(
      `UPDATE coupons SET is_active = COALESCE($1, is_active), value = COALESCE($2, value),
         usage_limit = COALESCE($3, usage_limit) WHERE id = $4 RETURNING *`,
      [b.isActive ?? null, b.value != null ? num(b.value) : null, b.usageLimit != null ? num(b.usageLimit) : null, Number(req.params.id)]
    );
    res.json({ item: rows[0] });
  })
);

router.delete(
  '/coupons/:id',
  ah(async (req, res) => {
    await q('DELETE FROM coupons WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  })
);

// --- reviews ---------------------------------------------------------------
router.get(
  '/reviews',
  ah(async (req, res) => {
    const status = req.query.status ? String(req.query.status) : null;
    const { rows } = await q(
      `SELECT r.*, p.name AS product_name, p.slug AS product_slug
         FROM reviews r JOIN products p ON p.id = r.product_id
        ${status ? 'WHERE r.status = $1' : ''} ORDER BY r.created_at DESC LIMIT 200`,
      status ? [status] : []
    );
    res.json({ items: rows });
  })
);

router.patch(
  '/reviews/:id',
  ah(async (req, res) => {
    const status = req.body?.status;
    if (!['pending', 'approved', 'rejected'].includes(status))
      return res.status(400).json({ error: 'وضعیت نامعتبر است.' });
    const { rows } = await q('UPDATE reviews SET status = $1 WHERE id = $2 RETURNING *', [status, Number(req.params.id)]);
    if (rows[0] && status === 'approved') {
      await q(
        `UPDATE products SET rating = ROUND((SELECT avg(rating) FROM reviews WHERE product_id = $1 AND status = 'approved')::numeric, 1),
           review_count = (SELECT count(*) FROM reviews WHERE product_id = $1 AND status = 'approved') WHERE id = $1`,
        [rows[0].product_id]
      );
    }
    res.json({ item: rows[0] });
  })
);

router.delete(
  '/reviews/:id',
  ah(async (req, res) => {
    await q('DELETE FROM reviews WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  })
);

// --- banners, newsletter, messages, settings -------------------------------
router.get(
  '/banners',
  ah(async (_req, res) => {
    const { rows } = await q('SELECT * FROM banners ORDER BY position, sort_order, id');
    res.json({ items: rows });
  })
);

router.post(
  '/banners',
  ah(async (req, res) => {
    const b = req.body || {};
    if (!b.title) return res.status(400).json({ error: 'عنوان بنر الزامی است.' });
    const { rows } = await q(
      `INSERT INTO banners (title, subtitle, text, image, cta_label, cta_link, position, is_active, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [b.title, b.subtitle || null, b.text || null, b.image || null, b.ctaLabel || null, b.ctaLink || null,
       b.position || 'promo', b.isActive !== false, num(b.sortOrder, 99)]
    );
    res.status(201).json({ item: rows[0] });
  })
);

router.patch(
  '/banners/:id',
  ah(async (req, res) => {
    const b = req.body || {};
    const { rows } = await q(
      `UPDATE banners SET title = COALESCE($1, title), subtitle = COALESCE($2, subtitle),
         text = COALESCE($3, text), image = COALESCE($4, image), cta_label = COALESCE($5, cta_label),
         cta_link = COALESCE($6, cta_link), is_active = COALESCE($7, is_active)
       WHERE id = $8 RETURNING *`,
      [b.title ?? null, b.subtitle ?? null, b.text ?? null, b.image ?? null, b.ctaLabel ?? null,
       b.ctaLink ?? null, b.isActive ?? null, Number(req.params.id)]
    );
    res.json({ item: rows[0] });
  })
);

router.delete(
  '/banners/:id',
  ah(async (req, res) => {
    await q('DELETE FROM banners WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  })
);

router.get(
  '/newsletter',
  ah(async (_req, res) => {
    const { rows } = await q('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC');
    res.json({ items: rows });
  })
);

router.delete(
  '/newsletter/:id',
  ah(async (req, res) => {
    await q('DELETE FROM newsletter_subscribers WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  })
);

router.get(
  '/messages',
  ah(async (_req, res) => {
    const { rows } = await q('SELECT * FROM messages ORDER BY created_at DESC');
    res.json({ items: rows });
  })
);

router.patch(
  '/messages/:id',
  ah(async (req, res) => {
    await q('UPDATE messages SET is_read = COALESCE($1, is_read) WHERE id = $2', [
      req.body?.isRead ?? null,
      Number(req.params.id),
    ]);
    res.json({ ok: true });
  })
);

router.delete(
  '/messages/:id',
  ah(async (req, res) => {
    await q('DELETE FROM messages WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  })
);

router.get(
  '/settings',
  ah(async (_req, res) => {
    const { rows } = await q('SELECT key, value FROM settings');
    res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
  })
);

router.put(
  '/settings',
  ah(async (req, res) => {
    const payload = req.body?.settings || {};
    for (const [key, value] of Object.entries(payload)) {
      await q(
        'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = $2',
        [key, JSON.stringify(value)]
      );
    }
    const { rows } = await q('SELECT key, value FROM settings');
    res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
  })
);

// --- image upload (base64 → file on disk) ----------------------------------
const uploadDir = path.join(process.cwd(), 'uploads');

router.post(
  '/uploads',
  ah(async (req, res) => {
    const dataUrl = String(req.body?.dataUrl || '');
    const match = dataUrl.match(/^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/);
    if (!match) return res.status(400).json({ error: 'فایل تصویری معتبر نیست.' });
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 6 * 1024 * 1024) return res.status(413).json({ error: 'حجم تصویر باید کمتر از ۶ مگابایت باشد.' });
    await mkdir(uploadDir, { recursive: true });
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    await writeFile(path.join(uploadDir, name), buffer);
    res.status(201).json({ url: `/api/uploads/${name}` });
  })
);

export default router;
