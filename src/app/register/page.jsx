'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'ثبت‌نام ناموفق بود');
      router.push('/account');
      router.refresh();
    } catch (registerError) {
      setError(registerError.message);
      setLoading(false);
    }
  };

  return (
    <div className="shell flex justify-center py-12">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <h1 className="text-lg font-black text-ink">ساخت حساب کاربری</h1>
        <p className="mt-1.5 text-xs text-muted">در چند ثانیه ثبت‌نام کنید و از تخفیف‌ها باخبر شوید.</p>

        <form onSubmit={submit} className="mt-6 space-y-3">
          <label className="block text-xs font-bold text-muted">
            نام و نام خانوادگی
            <input
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className="field mt-1.5"
              placeholder="مثلاً علی رضایی"
            />
          </label>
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
              minLength={6}
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              className="field mt-1.5"
              placeholder="حداقل ۶ کاراکتر"
              dir="ltr"
            />
          </label>

          {error ? <p className="rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-600">{error}</p> : null}

          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-70">
            {loading ? 'در حال ثبت‌نام…' : 'ثبت‌نام'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-muted">
          قبلاً ثبت‌نام کرده‌اید؟{' '}
          <Link href="/login" className="font-bold text-brand hover:underline">
            وارد شوید
          </Link>
        </p>
      </div>
    </div>
  );
}
