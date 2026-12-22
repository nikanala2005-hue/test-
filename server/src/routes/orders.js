import express from 'express';
import { pool, q } from '../db.js';
import { ah, mapOrder } from '../serialize.js';
import { optionalAuth } from '../auth.js';

const router = express.Router();

const FREE_SHIPPING_FROM = 2000000;
const SHIPPING = { standard: 45000, express: 95000 };

async function findCoupon(code, subtotal) {
  if (!code) return { discount: 0, coupon: null };
  const { rows } = await q('select * from coupons where upper(code) = upper($1) and active = true', [code.trim()]);
  const coupon = rows[0];
  if (!coupon) return { error: 'کد تخفیف معتبر نیست.' };
  if (subtotal < coupon.min_subtotal) {
    return {
      error: `این کد برای سفارش‌های بالای ${coupon.min_subtotal.toLocaleString('fa-IR')} تومان فعال است.`,
    };
  }
  const discount =
    coupon.kind === 'percent' ? Math.floor((subtotal * coupon.value) / 100) : Math.min(coupon.value, subtotal);
  return { coupon, discount };
}

router.post(
  '/coupons/validate',
  ah(async (req, res) => {
    const code = String(req.body.code || '').trim();
    const subtotal = Number(req.body.subtotal || 0);
    if (!code) return res.status(400).json({ valid: false, error: 'کد تخفیف را وارد کنید.' });
    const result = await findCoupon(code, subtotal);
    if (result.error) return res.json({ valid: false, error: result.error });
    res.json({ valid: true, code: result.coupon.code, discount: result.discount });
  })
);

router.post(
  '/',
  optionalAuth,
  ah(async (req, res) => {
    const b = req.body || {};
    const items = Array.isArray(b.items) ? b.items : [];
    if (!items.length) return res.status(400).json({ error: 'سبد خرید خالی است.' });

    const required = ['fullName', 'phone', 'province', 'city', 'address'];
    for (const field of required) {
      if (!String(b[field] || '').trim()) return res.status(400).json({ error: 'لطفاً همه فیلدهای اجباری را کامل کنید.' });
    }
    if (!/^[0-9\u06F0-\u06F9]{10,11}$/.test(String(b.phone).trim())) {
      return res.status(400).json({ error: 'شماره موبایل معتبر نیست.' });
    }

    const client = await pool.connect();
    try {
      await client.query('begin');
      const prepared = [];
      let subtotal = 0;

      for (const item of items) {
        const qty = Math.max(1, Math.min(10, Number(item.qty) || 1));
        const { rows } = await client.query(
          `select p.*, b.name as brand_name,
             coalesce((select url from product_images where product_id = p.id order by sort_order limit 1), null) as image
           from products p left join brands b on b.id = p.brand_id
           where p.id = $1 and p.is_active`,
          [Number(item.productId)]
        );
        const product = rows[0];
        if (!product) throw new Error('یکی از محصولات سبد خرید موجود نیست.');

        if (!item.size) throw new Error(`انتخاب سایز برای «${product.name}» الزامی است.`);
        const stockRow = await client.query('select stock from product_sizes where product_id = $1 and size = $2', [
          product.id,
          String(item.size),
        ]);
        if (!stockRow.rows[0]) throw new Error(`سایز ${item.size} برای «${product.name}» موجود نیست.`);
        if (stockRow.rows[0].stock < qty) throw new Error(`موجودی «${product.name}» در سایز ${item.size} کافی نیست.`);

        subtotal += product.price * qty;
        prepared.push({ product, qty, size: String(item.size), color: item.color || null });
      }

      const couponResult = await findCoupon(b.couponCode, subtotal);
      if (couponResult.error) throw new Error(couponResult.error);
      const discount = couponResult.discount || 0;

      const delivery = b.deliveryMethod === 'express' ? 'express' : 'standard';
      const shipping =
        delivery === 'express'
          ? SHIPPING.express
          : subtotal - discount >= FREE_SHIPPING_FROM
            ? 0
            : SHIPPING.standard;
      const total = Math.max(0, subtotal - discount + shipping);

      for (const item of prepared) {
        const upd = await client.query(
          'update product_sizes set stock = stock - $1 where product_id = $2 and size = $3 and stock >= $1',
          [item.qty, item.product.id, item.size]
        );
        if (upd.rowCount === 0) throw new Error(`موجودی «${item.product.name}» کافی نیست.`);
        await client.query('update products set sold = sold + $1 where id = $2', [item.qty, item.product.id]);
      }

      const orderRes = await client.query(
        `insert into orders (number, user_id, status, payment_status, payment_method, full_name, phone, email,
          province, city, address, postal_code, notes, delivery_method, coupon_code, subtotal, discount, shipping, total)
         values ($1,$2,'pending','unpaid','demo',$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) returning *`,
        [
          `TMP-${Date.now()}`,
          req.user ? req.user.id : null,
          String(b.fullName).trim(),
          String(b.phone).trim(),
          b.email ? String(b.email).trim() : null,
          String(b.province).trim(),
          String(b.city).trim(),
          String(b.address).trim(),
          b.postalCode ? String(b.postalCode).trim() : null,
          b.notes ? String(b.notes).trim() : null,
          delivery,
          couponResult.coupon ? couponResult.coupon.code : null,
          subtotal,
          discount,
          shipping,
          total,
        ]
      );
      const order = orderRes.rows[0];
      const number = `ST-${1000 + order.id}`;
      await client.query('update orders set number = $1 where id = $2', [number, order.id]);

      for (const item of prepared) {
        await client.query(
          `insert into order_items (order_id, product_id, name, brand, image, size, color, qty, unit_price)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [
            order.id,
            item.product.id,
            item.product.name,
            item.product.brand_name,
            item.product.image,
            item.size,
            item.color,
            item.qty,
            item.product.price,
          ]
        );
      }

      if (couponResult.coupon) {
        await client.query('update coupons set used = used + 1 where id = $1', [couponResult.coupon.id]);
      }

      await client.query('commit');
      const itemsRes = await q('select * from order_items where order_id = $1', [order.id]);
      res.json(mapOrder({ ...order, number }, itemsRes.rows));
    } catch (err) {
      await client.query('rollback');
      res.status(400).json({ error: err.message || 'ثبت سفارش انجام نشد.' });
    } finally {
      client.release();
    }
  })
);

router.post(
  '/track',
  ah(async (req, res) => {
    const number = String(req.body.number || '').trim().toUpperCase();
    const phone = String(req.body.phone || '').trim();
    if (!number) return res.status(400).json({ error: 'شماره سفارش را وارد کنید.' });
    const { rows } = await q('select * from orders where upper(number) = $1', [number]);
    const order = rows[0];
    if (!order || (phone && order.phone !== phone)) {
      return res.status(404).json({ error: 'سفارشی با این اطلاعات پیدا نشد.' });
    }
    const items = await q('select * from order_items where order_id = $1', [order.id]);
    res.json(mapOrder(order, items.rows));
  })
);

router.get(
  '/:number',
  ah(async (req, res) => {
    const { rows } = await q('select * from orders where upper(number) = $1', [String(req.params.number).toUpperCase()]);
    if (!rows[0]) return res.status(404).json({ error: 'سفارش یافت نشد.' });
    const items = await q('select * from order_items where order_id = $1', [rows[0].id]);
    res.json(mapOrder(rows[0], items.rows));
  })
);

export default router;
