import { NextResponse } from 'next/server';
import { pool, query } from '@/lib/db';
import { currentUser } from '@/lib/auth';

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: 'ابتدا وارد شوید' }, { status: 401 });

  const { rows } = await query(
    `SELECT o.*, COALESCE(json_agg(json_build_object('name', i.name, 'qty', i.qty, 'price', i.price, 'image', i.image)) FILTER (WHERE i.id IS NOT NULL), '[]') AS items
     FROM orders o
     LEFT JOIN order_items i ON i.order_id = o.id
     WHERE o.user_id = $1
     GROUP BY o.id
     ORDER BY o.created_at DESC`,
    [user.id],
  );

  return NextResponse.json({ orders: rows });
}

export async function POST(request) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: 'برای ثبت سفارش ابتدا وارد شوید' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const items = Array.isArray(body.items) ? body.items : [];
  const customer = body.customer ?? {};

  if (items.length === 0) {
    return NextResponse.json({ error: 'سبد خرید خالی است' }, { status: 400 });
  }
  if (!customer.name || !customer.phone || !customer.city || !customer.address) {
    return NextResponse.json({ error: 'اطلاعات ارسال سفارش کامل نیست' }, { status: 400 });
  }
  if (!/^0?9\d{9}$/.test(String(customer.phone).replace(/[^\d]/g, ''))) {
    return NextResponse.json({ error: 'شماره موبایل معتبر نیست' }, { status: 400 });
  }

  const ids = items.map((item) => Number(item.id)).filter((id) => Number.isInteger(id) && id > 0);
  if (ids.length === 0) {
    return NextResponse.json({ error: 'محصولات سبد خرید معتبر نیستند' }, { status: 400 });
  }

  const { rows: products } = await query(
    'SELECT id, name, price, image, stock FROM products WHERE id = ANY($1::int[]) AND is_active = true',
    [ids],
  );

  const lines = [];
  for (const item of items) {
    const product = products.find((row) => row.id === Number(item.id));
    if (!product) continue;
    const qty = Math.max(1, Math.min(Number(item.qty) || 1, 10));
    lines.push({
      product_id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
      qty,
    });
  }

  if (lines.length === 0) {
    return NextResponse.json({ error: 'هیچ محصول معتبری در سبد نیست' }, { status: 400 });
  }

  const total = lines.reduce((sum, line) => sum + line.price * line.qty, 0);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: orderRows } = await client.query(
      `INSERT INTO orders (user_id, customer_name, phone, city, address, postal_code, note, total, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'pending') RETURNING id, total, status, created_at`,
      [
        user.id,
        customer.name,
        customer.phone,
        customer.city,
        customer.address,
        customer.postalCode ?? null,
        customer.note ?? null,
        total,
      ],
    );
    const order = orderRows[0];

    for (const line of lines) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, name, price, qty, image) VALUES ($1,$2,$3,$4,$5,$6)',
        [order.id, line.product_id, line.name, line.price, line.qty, line.image],
      );
      await client.query('UPDATE products SET stock = GREATEST(stock - $1, 0) WHERE id = $2', [line.qty, line.product_id]);
    }

    await client.query('COMMIT');
    return NextResponse.json({ order });
  } catch (error) {
    await client.query('ROLLBACK');
    return NextResponse.json({ error: 'ثبت سفارش انجام نشد' }, { status: 500 });
  } finally {
    client.release();
  }
}
