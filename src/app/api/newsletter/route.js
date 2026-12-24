import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  const { email } = await request.json().catch(() => ({}));

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
    return NextResponse.json({ error: 'ایمیل معتبر وارد کنید' }, { status: 400 });
  }

  await query('INSERT INTO subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING', [email]);
  return NextResponse.json({ ok: true });
}
