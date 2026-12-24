import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { SESSION_COOKIE, hashPassword, sessionCookieOptions, signSession } from '@/lib/auth';

export async function POST(request) {
  const { name, email, password } = await request.json().catch(() => ({}));

  if (!name || !email || !password) {
    return NextResponse.json({ error: 'همه فیلدها الزامی هستند' }, { status: 400 });
  }
  if (String(password).length < 6) {
    return NextResponse.json({ error: 'رمز عبور باید حداقل ۶ کاراکتر باشد' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
    return NextResponse.json({ error: 'ایمیل معتبر نیست' }, { status: 400 });
  }

  const existing = await query('SELECT id FROM users WHERE lower(email) = lower($1)', [email]);
  if (existing.rows.length > 0) {
    return NextResponse.json({ error: 'این ایمیل قبلاً ثبت شده است' }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const { rows } = await query(
    'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
    [name, email, passwordHash, 'customer'],
  );
  const user = rows[0];

  const token = signSession(user);
  const response = NextResponse.json({ user });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return response;
}
