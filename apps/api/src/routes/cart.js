import express from 'express';
import { q } from '../db.js';
import { ah, requireAuth } from '../auth.js';
import { mapProduct } from './catalog.js';

const router = express.Router();
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const CART_SQL = `
  SELECT ci.id AS cart_item_id, ci.quantity, p.*, b.name AS brand_name, b.slug AS brand_slug,
         c.name AS category_name, c.slug AS category_slug
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    LEFT JOIN brands b ON b.id = p.brand_id
    LEFT JOIN categories c ON c.id = p.category_id
   WHERE ci.user_id = $1
   ORDER BY ci.id`;

async function cartPayload(userId) {
  const { rows } = await q(CART_SQL, [userId]);
  const items = rows.map((r) => ({ id: r.cart_item_id, quantity: r.quantity, product: mapProduct(r) }));
  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  return { items, subtotal, count };
}

router.get(
  '/cart',
  requireAuth,
  ah(async (req, res) => res.json(await cartPayload(req.user.id)))
);

router.post(
  '/cart',
  requireAuth,
  ah(async (req, res) => {
    const productId = Number(req.body?.productId);
    const quantity = Math.min(Math.max(Number(req.body?.quantity) || 1, 1), 20);
    const { rows } = await q('SELECT stock FROM products WHERE id = $1 AND is_active', [productId]);
    if (!rows[0]) return res.status(404).json({ error: 'محصول یافت نشد.' });
    if (rows[0].stock <= 0) return res.status(400).json({ error: 'این محصول موجود نیست.' });
    await q(
      `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, 20)`,
      [req.user.id, productId, quantity]
    );
    res.status(201).json(await cartPayload(req.user.id));
  })
);

router.post(
  '/cart/merge',
  requireAuth,
  ah(async (req, res) => {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    for (const item of items) {
      const productId = Number(item.productId);
      const quantity = Math.min(Math.max(Number(item.quantity) || 1, 1), 20);
      if (!productId) continue;
      await q(
        `INSERT INTO cart_items (user_id, product_id, quantity)
         SELECT $1, p.id, $3 FROM products p WHERE p.id = $2 AND p.is_active AND p.stock > 0
         ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, 20)`,
        [req.user.id, productId, quantity]
      );
    }
    res.json(await cartPayload(req.user.id));
  })
);

router.patch(
  '/cart/:productId',
  requireAuth,
  ah(async (req, res) => {
    const quantity = Math.min(Math.max(Number(req.body?.quantity) || 1, 1), 20);
    await q('UPDATE cart_items SET quantity = $1 WHERE user_id = $2 AND product_id = $3', [
      quantity,
      req.user.id,
      Number(req.params.productId),
    ]);
    res.json(await cartPayload(req.user.id));
  })
);

router.delete(
  '/cart/:productId',
  requireAuth,
  ah(async (req, res) => {
    await q('DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2', [
      req.user.id,
      Number(req.params.productId),
    ]);
    res.json(await cartPayload(req.user.id));
  })
);

router.delete(
  '/cart',
  requireAuth,
  ah(async (req, res) => {
    await q('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
    res.json(await cartPayload(req.user.id));
  })
);

// --- wishlist --------------------------------------------------------------
router.get(
  '/wishlist',
  requireAuth,
  ah(async (req, res) => {
    const { rows } = await q(
      `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug, c.name AS category_name, c.slug AS category_slug
         FROM wishlist w JOIN products p ON p.id = w.product_id
         LEFT JOIN brands b ON b.id = p.brand_id
         LEFT JOIN categories c ON c.id = p.category_id
        WHERE w.user_id = $1 AND p.is_active ORDER BY w.created_at DESC`,
      [req.user.id]
    );
    res.json({ items: rows.map(mapProduct) });
  })
);

router.post(
  '/wishlist',
  requireAuth,
  ah(async (req, res) => {
    const productId = Number(req.body?.productId);
    if (!productId) return res.status(400).json({ error: 'محصول نامعتبر است.' });
    const existing = await q('SELECT id FROM wishlist WHERE user_id = $1 AND product_id = $2', [
      req.user.id,
      productId,
    ]);
    if (existing.rowCount) {
      await q('DELETE FROM wishlist WHERE id = $1', [existing.rows[0].id]);
      return res.json({ active: false });
    }
    await q('INSERT INTO wishlist (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [
      req.user.id,
      productId,
    ]);
    res.json({ active: true });
  })
);

// --- addresses -------------------------------------------------------------
router.get(
  '/addresses',
  requireAuth,
  ah(async (req, res) => {
    const { rows } = await q('SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, id DESC', [
      req.user.id,
    ]);
    res.json({ items: rows });
  })
);

router.post(
  '/addresses',
  requireAuth,
  ah(async (req, res) => {
    const { title, recipient, phone, province, city, address, postalCode, isDefault } = req.body || {};
    if (!title || !recipient || !phone || !province || !city || !address)
      return res.status(400).json({ error: 'همه فیلدهای آدرس الزامی است.' });
    if (isDefault) await q('UPDATE addresses SET is_default = false WHERE user_id = $1', [req.user.id]);
    const { rows } = await q(
      `INSERT INTO addresses (user_id, title, recipient, phone, province, city, address, postal_code, is_default)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [req.user.id, title, recipient, phone, province, city, address, postalCode || null, !!isDefault]
    );
    res.status(201).json({ item: rows[0] });
  })
);

router.delete(
  '/addresses/:id',
  requireAuth,
  ah(async (req, res) => {
    await q('DELETE FROM addresses WHERE id = $1 AND user_id = $2', [Number(req.params.id), req.user.id]);
    res.json({ ok: true });
  })
);

// --- coupons ---------------------------------------------------------------
router.post(
  '/coupons/validate',
  ah(async (req, res) => {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const subtotal = Number(req.body?.subtotal) || 0;
    if (!code) return res.status(400).json({ error: 'کد تخفیف را وارد کنید.' });
    const { rows } = await q('SELECT * FROM coupons WHERE code = $1 AND is_active', [code]);
    const coupon = rows[0];
    if (!coupon) return res.status(404).json({ error: 'کد تخفیف معتبر نیست.' });
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date())
      return res.status(400).json({ error: 'این کد تخفیف منقضی شده است.' });
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit)
      return res.status(400).json({ error: 'ظرفیت استفاده از این کد تکمیل شده است.' });
    if (subtotal < Number(coupon.min_subtotal))
      return res.status(400).json({
        error: `حداقل مبلغ سفارش برای این کد ${Number(coupon.min_subtotal).toLocaleString('fa-IR')} تومان است.`,
      });
    let discount =
      coupon.type === 'percent' ? Math.round((subtotal * Number(coupon.value)) / 100) : Number(coupon.value);
    if (coupon.max_discount) discount = Math.min(discount, Number(coupon.max_discount));
    discount = Math.min(discount, subtotal);
    res.json({
      code: coupon.code,
      type: coupon.type,
      value: Number(coupon.value),
      discount,
      label:
        coupon.type === 'percent'
          ? `${Number(coupon.value).toLocaleString('fa-IR')}٪ تخفیف`
          : `${Number(coupon.value).toLocaleString('fa-IR')} تومان تخفیف`,
    });
  })
);

// --- newsletter & contact --------------------------------------------------
router.post(
  '/newsletter',
  ah(async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!emailRe.test(email)) return res.status(400).json({ error: 'ایمیل وارد شده معتبر نیست.' });
    await q('INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING', [email]);
    res.status(201).json({ ok: true, message: 'عضویت شما در خبرنامه ثبت شد.' });
  })
);

router.post(
  '/messages',
  ah(async (req, res) => {
    const { name, email, subject, message } = req.body || {};
    if (!name || !message) return res.status(400).json({ error: 'نام و متن پیام الزامی است.' });
    if (!emailRe.test(String(email || ''))) return res.status(400).json({ error: 'ایمیل معتبر نیست.' });
    await q('INSERT INTO messages (name, email, subject, message) VALUES ($1,$2,$3,$4)', [
      String(name).slice(0, 120),
      String(email),
      subject ? String(subject).slice(0, 200) : null,
      String(message).slice(0, 4000),
    ]);
    res.status(201).json({ ok: true, message: 'پیام شما ثبت شد؛ کارشناسان ما به‌زودی پاسخ می‌دهند.' });
  })
);

export default router;
