import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { currentUser } from '@/lib/auth';

async function requireAdmin() {
  const user = await currentUser();
  if (!user || user.role !== 'admin') return null;
  return user;
}

export async function PATCH(request, { params }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });

  const { id } = await params;
  const body = await request.json().catch(() => ({}));

  const fields = [];
  const values = [];
  const push = (column, value) => {
    values.push(value);
    fields.push(`${column} = $${values.length}`);
  };

  if (body.name !== undefined) push('name', String(body.name));
  if (body.price !== undefined) push('price', Number(body.price));
  if (body.comparePrice !== undefined) push('compare_price', Number(body.comparePrice) || null);
  if (body.stock !== undefined) push('stock', Number(body.stock) || 0);
  if (body.isActive !== undefined) push('is_active', Boolean(body.isActive));
  if (body.badge !== undefined) push('badge', body.badge ? String(body.badge) : null);

  if (fields.length === 0) {
    return NextResponse.json({ error: 'تغییری ارسال نشده است' }, { status: 400 });
  }

  values.push(Number(id));
  const { rows } = await query(
    `UPDATE products SET ${fields.join(', ')} WHERE id = $${values.length} RETURNING *`,
    values,
  );

  if (rows.length === 0) return NextResponse.json({ error: 'محصول یافت نشد' }, { status: 404 });
  return NextResponse.json({ product: rows[0] });
}

export async function DELETE(_request, { params }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });

  const { id } = await params;
  await query('UPDATE products SET is_active = false WHERE id = $1', [Number(id)]);
  return NextResponse.json({ ok: true });
}
