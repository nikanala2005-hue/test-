'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'ورود ناموفق بود');
      router.push('/account');
      router.refresh();
    } catch (loginError) {
      setError(loginError.message);
      setLoading(false);
    }
  };

  return (
    <div className="shell flex justify-center py-12">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <h1 className="text-lg font-black text-ink">ورود به حساب کاربری</h1>
        <p className="mt-1.5 text-xs text-muted">برای پیگیری سفارش‌ها و خرید سریع‌تر وارد شوید.</p>

        <form onSubmit={submit} className="mt-6 space-y-3">
          <label className="block text-xs font-bold text-muted">
            ایمیل
            <input
              required
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              className="field mt-1.5"
              placeholder="you@example.com"
              dir="ltr"
            />
          </label>
          <label className="block text-xs font-bold text-muted">
            رمز عبور
            <input
              required
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              className="field mt-1.5"
              placeholder="••••••••"
              dir="ltr"
            />
          </label>

          {error ? <p className="rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-600">{error}</p> : null}

          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-70">
            {loading ? 'در حال ورود…' : 'ورود'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-muted">
          حساب کاربری ندارید؟{' '}
          <Link href="/register" className="font-bold text-brand hover:underline">
            ثبت‌نام کنید
          </Link>
        </p>

        <div className="mt-6 rounded-xl bg-soft p-3 text-[11px] leading-6 text-muted">
          <p className="font-bold text-ink">حساب‌های نمایشی</p>
          <p dir="ltr" className="text-start">demo@halachin.ir / demo1234</p>
          <p dir="ltr" className="text-start">admin@halachin.ir / admin1234</p>
        </div>
      </div>
    </div>
  );
}
