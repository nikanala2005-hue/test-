'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'ورود ناموفق بود');
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ورود');
      setLoading(false);
    }
  }

  return (
    <div className="container-luxe flex justify-center py-16">
      <div className="w-full max-w-md">
        <div className="text-center">
          <p className="font-display text-[26px] tracking-luxe text-ink">MAJORI</p>
          <h1 className="mt-5 text-[21px] font-semibold text-ink">ورود به حساب کاربری</h1>
          <p className="mt-2 text-[12px] text-muted">برای پیگیری سفارش‌ها و ذخیره علاقه‌مندی‌ها وارد شوید.</p>
        </div>

        <form onSubmit={submit} className="mt-8 space-y-4 border border-line p-6">
          <div>
            <label className="label" htmlFor="email">
              ایمیل
            </label>
            <input
              id="email"
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="password">
              رمز عبور
            </label>
            <input
              id="password"
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
              required
            />
          </div>
          {error ? <p className="text-[11.5px] text-rose-600">{error}</p> : null}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 size={15} className="animate-spin" /> : null}
            ورود
          </button>
          <div className="flex items-center justify-between pt-1 text-[11.5px]">
            <Link href="/account/forgot" className="text-muted hover:text-ink">
              رمز عبور را فراموش کرده‌اید؟
            </Link>
            <Link href="/account/register" className="text-ink underline underline-offset-4">
              ساخت حساب جدید
            </Link>
          </div>
        </form>

        <div className="mt-4 border border-dashed border-line bg-cream-50 p-4 text-[11px] leading-6 text-muted">
          حساب نمایشی برای بررسی: <span dir="ltr">sara@example.com</span> / <span dir="ltr">customer1234</span>
        </div>
      </div>
    </div>
  );
}
