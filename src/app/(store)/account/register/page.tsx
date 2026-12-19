'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'ثبت‌نام ناموفق بود');
      router.push('/account');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ثبت‌نام');
      setLoading(false);
    }
  }

  return (
    <div className="container-luxe flex justify-center py-16">
      <div className="w-full max-w-md">
        <div className="text-center">
          <p className="font-display text-[26px] tracking-luxe text-ink">MAJORI</p>
          <h1 className="mt-5 text-[21px] font-semibold text-ink">ساخت حساب کاربری</h1>
          <p className="mt-2 text-[12px] text-muted">با عضویت در ماجوری، خرید سریع‌تر و پیگیری آسان‌تر را تجربه کنید.</p>
        </div>

        <form onSubmit={submit} className="mt-8 space-y-4 border border-line p-6">
          <div>
            <label className="label" htmlFor="name">
              نام و نام خانوادگی
            </label>
            <input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="field"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="email">
              ایمیل
            </label>
            <input
              id="email"
              type="email"
              dir="ltr"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="field"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="phone">
              شماره موبایل (اختیاری)
            </label>
            <input
              id="phone"
              dir="ltr"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="field"
              placeholder="09123456789"
            />
          </div>
          <div>
            <label className="label" htmlFor="password">
              رمز عبور (حداقل ۸ کاراکتر)
            </label>
            <input
              id="password"
              type="password"
              dir="ltr"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="field"
              required
            />
          </div>
          {error ? <p className="text-[11.5px] text-rose-600">{error}</p> : null}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 size={15} className="animate-spin" /> : null}
            ثبت‌نام
          </button>
          <p className="pt-1 text-center text-[11.5px] text-muted">
            قبلاً ثبت‌نام کرده‌اید؟{' '}
            <Link href="/account/login" className="text-ink underline underline-offset-4">
              ورود
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
