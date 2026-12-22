import express from 'express';
import { q } from '../db.js';
import { ah, mapOrder, PRODUCT_SELECT, mapProduct } from '../serialize.js';
import { checkPassword, hashPassword, publicUser, requireAuth } from '../auth.js';

const router = express.Router();
router.use(requireAuth);

router.get(
  '/',
  ah(async (req, res) => {
    const [orders, wishlist] = await Promise.all([
      q('select count(*)::int as c from orders where user_id = $1', [req.user.id]),
      q('select count(*)::int as c from wishlists where user_id = $1', [req.user.id]),
    ]);
    res.json({
      user: publicUser(req.user),
      counts: { orders: orders.rows[0].c, wishlist: wishlist.rows[0].c },
    });
  })
);

router.put(
  '/',
  ah(async (req, res) => {
    const name = String(req.body.name || '').trim();
    const phone = String(req.body.phone || '').trim();
    if (name.length < 3) return res.status(400).json({ error: 'نام و نام خانوادگی را کامل وارد کنید.' });
    if (!/^[0-9\u06F0-\u06F9]{10,11}$/.test(phone)) return res.status(400).json({ error: 'شماره موبایل معتبر نیست.' });
    const { rows } = await q('update users set name = $1, phone = $2 where id = $3 returning *', [
      name,
      phone,
      req.user.id,
    ]);
    res.json({ user: publicUser(rows[0]) });
  })
);

router.post(
  '/password',
  ah(async (req, res) => {
    const current = String(req.body.current || '');
    const next = String(req.body.next || '');
    if (next.length < 8) return res.status(400).json({ error: 'رمز عبور جدید باید حداقل ۸ کاراکتر باشد.' });
    if (!(await checkPassword(current, req.user.password_hash))) {
      return res.status(400).json({ error: 'رمز عبور فعلی نادرست است.' });
    }
    await q('update users set password_hash = $1 where id = $2', [await hashPassword(next), req.user.id]);
    res.json({ message: 'رمز عبور با موفقیت تغییر کرد.' });
  })
);

router.get(
  '/orders',
  ah(async (req, res) => {
    const { rows } = await q('select * from orders where user_id = $1 order by created_at desc', [req.user.id]);
    const items = await q('select * from order_items where order_id = any($1::int[])', [rows.map((r) => r.id)]);
    res.json(
      rows.map((o) => mapOrder(o, items.rows.filter((i) => i.order_id === o.id)))
    );
  })
);

router.get(
  '/orders/:id',
  ah(async (req, res) => {
    const { rows } = await q('select * from orders where id = $1 and user_id = $2', [
      Number(req.params.id),
      req.user.id,
    ]);
    if (!rows[0]) return res.status(404).json({ error: 'سفارش یافت نشد.' });
    const items = await q('select * from order_items where order_id = $1', [rows[0].id]);
    res.json(mapOrder(rows[0], items.rows));
  })
);

router.get(
  '/addresses',
  ah(async (req, res) => {
    const { rows } = await q('select * from addresses where user_id = $1 order by is_default desc, id desc', [
      req.user.id,
    ]);
    res.json(rows);
  })
);

router.post(
  '/addresses',
  ah(async (req, res) => {
    const b = req.body || {};
    if (!b.fullName || !b.phone || !b.province || !b.city || !b.address) {
      return res.status(400).json({ error: 'همه فیلدهای اجباری آدرس را کامل کنید.' });
    }
    const { rows } = await q(
      `insert into addresses (user_id, label, full_name, phone, province, city, address, postal_code, is_default)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning *`,
      [
        req.user.id,
        b.label || 'آدرس',
        b.fullName,
        b.phone,
        b.province,
        b.city,
        b.address,
        b.postalCode || null,
        Boolean(b.isDefault),
      ]
    );
    if (b.isDefault) {
      await q('update addresses set is_default = false where user_id = $1 and id <> $2', [req.user.id, rows[0].id]);
    }
    res.json(rows[0]);
  })
);

router.delete(
  '/addresses/:id',
  ah(async (req, res) => {
    await q('delete from addresses where id = $1 and user_id = $2', [Number(req.params.id), req.user.id]);
    res.json({ ok: true });
  })
);

router.get(
  '/wishlist',
  ah(async (req, res) => {
    const { rows } = await q(
      `${PRODUCT_SELECT} where p.is_active and p.id in (select product_id from wishlists where user_id = $1)
       order by p.created_at desc`,
      [req.user.id]
    );
    res.json(rows.map(mapProduct));
  })
);

router.post(
  '/wishlist',
  ah(async (req, res) => {
    const ids = Array.isArray(req.body.productIds) ? req.body.productIds : [req.body.productId];
    for (const id of ids.filter(Boolean)) {
      await q('insert into wishlists (user_id, product_id) values ($1,$2) on conflict do nothing', [
        req.user.id,
        Number(id),
      ]);
    }
    res.json({ ok: true });
  })
);

router.delete(
  '/wishlist/:productId',
  ah(async (req, res) => {
    await q('delete from wishlists where user_id = $1 and product_id = $2', [
      req.user.id,
      Number(req.params.productId),
    ]);
    res.json({ ok: true });
  })
);

router.post(
  '/reviews',
  ah(async (req, res) => {
    const productId = Number(req.body.productId);
    const rating = Number(req.body.rating);
    const body = String(req.body.body || '').trim();
    if (!productId || !(rating >= 1 && rating <= 5)) return res.status(400).json({ error: 'امتیاز معتبر نیست.' });
    if (body.length < 5) return res.status(400).json({ error: 'متن نظر را کامل بنویسید.' });

    await q('insert into reviews (product_id, user_id, author, rating, body) values ($1,$2,$3,$4,$5)', [
      productId,
      req.user.id,
      req.user.name,
      rating,
      body,
    ]);
    const agg = await q('select avg(rating)::numeric(2,1) as avg, count(*)::int as c from reviews where product_id = $1', [
      productId,
    ]);
    await q('update products set rating = $1, review_count = $2 where id = $3', [
      agg.rows[0].avg,
      agg.rows[0].c,
      productId,
    ]);
    res.json({ ok: true });
  })
);

export default router;
