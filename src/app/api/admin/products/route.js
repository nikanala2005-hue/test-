import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { currentUser } from '@/lib/auth';

export async function POST(request) {
  const user = await currentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const name = String(body.name ?? '').trim();
  const price = Number(body.price);

  if (!name || !Number.isFinite(price) || price <= 0) {
    return NextResponse.json({ error: 'نام و قیمت محصول الزامی است' }, { status: 400 });
  }

  const slug = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const { rows } = await query(
    `INSERT INTO products (slug, name, brand, description, price, compare_price, rating, reviews_count, image, category_slug, badge, stock, is_featured)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
    [
      slug,
      name,
      String(body.brand ?? 'حالاچین'),
      String(body.description ?? ''),
      price,
      Number(body.comparePrice) || null,
      4.5,
      0,
      String(body.image ?? '/images/p01.jpg'),
      String(body.category ?? 'sneakers'),
      body.badge ? String(body.badge) : null,
      Number(body.stock) || 10,
      Boolean(body.featured),
    ],
  );

  return NextResponse.json({ product: rows[0] });
}
