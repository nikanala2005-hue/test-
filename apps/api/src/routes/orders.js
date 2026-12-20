import express from 'express';
import { pool, q } from '../db.js';
import { ah, requireAuth } from '../auth.js';

const router = express.Router();

async function settingsMap() {
  const { rows } = await q('SELECT key, value FROM settings');
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

function shippingCost(method, subtotal, settings) {
  const free = Number(settings.free_shipping_threshold ?? 5000000);
  if (method === 'express') return Number(settings.express_shipping_cost ?? 120000);
  return subtotal >= free ? 0 : Number(settings.shipping_cost ?? 45000);
}

async function couponFor(code, subtotal, client) {
  if (!code) return { discount: 0, coupon: null };
  const { rows } = await client.query('SELECT * FROM coupons WHERE code = $1 AND is_active', [
    String(code).trim().toUpperCase(),
  ]);
  const coupon = rows[0];
  if (!coupon) throw Object.assign(new Error('کد تخفیف معتبر نیست.'), { status: 400 });
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date())
    throw Object.assign(new Error('این کد تخفیف منقضی شده است.'), { status: 400 });
  if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit)
    throw Object.assign(new Error('ظرفیت استفاده از این کد تکمیل شده است.'), { status: 400 });
  if (subtotal < Number(coupon.min_subtotal))
    throw Object.assign(new Error('مبلغ سفارش برای این کد تخفیف کافی نیست.'), { status: 400 });
  let discount =
    coupon.type === 'percent' ? Math.round((subtotal * Number(coupon.value)) / 100) : Number(coupon.value);
  if (coupon.max_discount) discount = Math.min(discount, Number(coupon.max_discount));
  return { discount: Math.min(discount, subtotal), coupon };
}

const mapOrder = (r, items = []) => ({
  id: r.id,
  orderNumber: r.order_number,
  userId: r.user_id,
  customer: {
    firstName: r.first_name,
    lastName: r.last_name,
    phone: r.phone,
    email: r.email,
    province: r.province,
    city: r.city,
    address: r.address,
    postalCode: r.postal_code,
    note: r.note,
  },
  shippingMethod: r.shipping_method,
  shippingCost: Number(r.shipping_cost),
  paymentMethod: r.payment_method,
  paymentStatus: r.payment_status,
  subtotal: Number(r.subtotal),
  discount: Number(r.discount),
  total: Number(r.total),
  couponCode: r.coupon_code,
  status: r.status,
  trackingCode: r.tracking_code,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  items: items.map((i) => ({
    id: i.id,
    productId: i.product_id,
    name: i.name,
    sku: i.sku,
    image: i.image,
    price: Number(i.price),
    quantity: i.quantity,
  })),
});

router.post(
  '/orders',
  ah(async (req, res) => {
    const b = req.body || {};
    const required = ['firstName', 'lastName', 'phone', 'province', 'city', 'address'];
    for (const field of required) {
      if (!b[field] || String(b[field]).trim().length < 2)
        return res.status(400).json({ error: 'لطفاً همه فیلدهای اجباری آدرس و مشخصات را کامل کنید.' });
    }
    if (!/^09\d{9}$/.test(String(b.phone))) return res.status(400).json({ error: 'شماره موبایل باید با ۰۹ شروع شود.' });
    if (b.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(b.email)))
      return res.status(400).json({ error: 'ایمیل وارد شده معتبر نیست.' });

    const items = Array.isArray(b.items) ? b.items.filter((i) => Number(i.productId) && Number(i.quantity) > 0) : [];
    if (!items.length) return res.status(400).json({ error: 'سبد خرید خالی است.' });

    const shippingMethod = b.shippingMethod === 'express' ? 'express' : 'standard';
    const paymentMethod = b.paymentMethod === 'cod' ? 'cod' : 'online';
    const settings = await settingsMap();

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      let subtotal = 0;
      const lines = [];
      for (const item of items) {
        const { rows } = await client.query(
          'SELECT id, name, sku, image, price, stock, is_active FROM products WHERE id = $1 FOR UPDATE',
          [Number(item.productId)]
        );
        const p = rows[0];
        if (!p || !p.is_active) throw Object.assign(new Error('یکی از محصولات سبد خرید موجود نیست.'), { status: 400 });
        const quantity = Math.min(Math.max(Number(item.quantity), 1), 20);
        if (p.stock < quantity)
          throw Object.assign(new Error(`موجودی «${p.name}» کافی نیست.`), { status: 400 });
        subtotal += Number(p.price) * quantity;
        lines.push({ ...p, quantity });
      }

      const { discount, coupon } = await couponFor(b.couponCode, subtotal, client);
      const shipping = shippingCost(shippingMethod, subtotal, settings);
      const total = Math.max(subtotal - discount + shipping, 0);

      const { rows: numberRows } = await client.query(
        "SELECT 'AD-' || lpad(nextval('order_number_seq')::text, 6, '0') AS number"
      );
      const orderNumber = numberRows[0].number;

      const { rows: orderRows } = await client.query(
        `INSERT INTO orders (order_number, user_id, first_name, last_name, phone, email, province, city,
           address, postal_code, note, shipping_method, shipping_cost, payment_method, payment_status,
           subtotal, discount, total, coupon_code, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'unpaid',$15,$16,$17,$18,'pending')
         RETURNING *`,
        [
          orderNumber,
          req.user?.id ?? null,
          String(b.firstName).trim(),
          String(b.lastName).trim(),
          String(b.phone),
          b.email || null,
          String(b.province),
          String(b.city),
          String(b.address),
          b.postalCode || null,
          b.note || null,
          shippingMethod,
          shipping,
          paymentMethod,
          subtotal,
          discount,
          total,
          coupon?.code ?? null,
        ]
      );
      const order = orderRows[0];

      for (const line of lines) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, name, sku, image, price, quantity)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [order.id, line.id, line.name, line.sku, line.image, line.price, line.quantity]
        );
        await client.query(
          'UPDATE products SET stock = stock - $1, sold_count = sold_count + $1 WHERE id = $2',
          [line.quantity, line.id]
        );
      }
      if (coupon) await client.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = $1', [coupon.id]);
      if (req.user) await client.query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);

      await client.query('COMMIT');

      const { rows: itemRows } = await q('SELECT * FROM order_items WHERE order_id = $1', [order.id]);
      res.status(201).json({
        order: mapOrder(order, itemRows),
        payment: {
          gatewayConnected: false,
          message:
            paymentMethod === 'online'
              ? 'درگاه پرداخت آنلاین هنوز به فروشگاه متصل نشده است. سفارش شما ثبت شد و برای هماهنگی پرداخت با شما تماس می‌گیریم.'
              : 'سفارش شما ثبت شد؛ مبلغ در زمان تحویل دریافت می‌شود.',
        },
      });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  })
);

router.get(
  '/orders',
  requireAuth,
  ah(async (req, res) => {
    const { rows } = await q(
      `SELECT o.*, count(oi.id)::int AS item_count,
              (array_agg(oi.image))[1] AS first_image,
              (array_agg(oi.name))[1] AS first_name_item
         FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id
        WHERE o.user_id = $1 GROUP BY o.id ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json({
      items: rows.map((r) => ({ ...mapOrder(r), itemCount: r.item_count, firstImage: r.first_image, firstItem: r.first_name_item })),
    });
  })
);

router.get(
  '/orders/:id',
  requireAuth,
  ah(async (req, res) => {
    const { rows } = await q('SELECT * FROM orders WHERE id = $1', [Number(req.params.id)]);
    const order = rows[0];
    if (!order) return res.status(404).json({ error: 'سفارش یافت نشد.' });
    if (order.user_id !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ error: 'دسترسی غیرمجاز' });
    const { rows: items } = await q('SELECT * FROM order_items WHERE order_id = $1 ORDER BY id', [order.id]);
    res.json({ order: mapOrder(order, items) });
  })
);

router.post(
  '/orders/:id/cancel',
  requireAuth,
  ah(async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [Number(req.params.id)]);
      const order = rows[0];
      if (!order) throw Object.assign(new Error('سفارش یافت نشد.'), { status: 404 });
      if (order.user_id !== req.user.id) throw Object.assign(new Error('دسترسی غیرمجاز'), { status: 403 });
      if (order.status !== 'pending')
        throw Object.assign(new Error('فقط سفارش‌های در انتظار پردازش قابل لغو هستند.'), { status: 400 });
      const { rows: items } = await client.query('SELECT product_id, quantity FROM order_items WHERE order_id = $1', [
        order.id,
      ]);
      for (const item of items) {
        if (item.product_id)
          await client.query('UPDATE products SET stock = stock + $1, sold_count = GREATEST(sold_count - $1, 0) WHERE id = $2', [
            item.quantity,
            item.product_id,
          ]);
      }
      await client.query("UPDATE orders SET status = 'cancelled', updated_at = now() WHERE id = $1", [order.id]);
      await client.query('COMMIT');
      res.json({ ok: true });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  })
);

export default router;
