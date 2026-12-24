import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { currentUser } from '@/lib/auth';

const STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];

export async function PATCH(request, { params }) {
  const user = await currentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  const { id } = await params;
  const { status } = await request.json().catch(() => ({}));

  if (!STATUSES.includes(status)) {
    return NextResponse.json({ error: 'وضعیت نامعتبر است' }, { status: 400 });
  }

  const { rows } = await query('UPDATE orders SET status = $1 WHERE id = $2 RETURNING id, status', [
    status,
    Number(id),
  ]);

  if (rows.length === 0) return NextResponse.json({ error: 'سفارش یافت نشد' }, { status: 404 });
  return NextResponse.json({ order: rows[0] });
}
