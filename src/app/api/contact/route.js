import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  const { name, email, subject, body } = await request.json().catch(() => ({}));

  if (!name || !email || !body) {
    return NextResponse.json({ error: 'نام، ایمیل و متن پیام الزامی است' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
    return NextResponse.json({ error: 'ایمیل معتبر نیست' }, { status: 400 });
  }

  await query('INSERT INTO messages (name, email, subject, body) VALUES ($1,$2,$3,$4)', [
    name,
    email,
    subject ?? null,
    body,
  ]);

  return NextResponse.json({ ok: true });
}
