import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { SESSION_COOKIE, checkPassword, sessionCookieOptions, signSession } from '@/lib/auth';

export async function POST(request) {
  const { email, password } = await request.json().catch(() => ({}));

  if (!email || !password) {
    return NextResponse.json({ error: 'ایمیل و رمز عبور الزامی است' }, { status: 400 });
  }

  const { rows } = await query('SELECT * FROM users WHERE lower(email) = lower($1)', [email]);
  const user = rows[0];

  if (!user || !(await checkPassword(password, user.password_hash))) {
    return NextResponse.json({ error: 'ایمیل یا رمز عبور نادرست است' }, { status: 401 });
  }

  const token = signSession(user);
  const response = NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return response;
}
