'use client';

import { useState } from 'react';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';

export function NewsletterForm({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!valid) {
      setState('error');
      setMessage('ایمیل وارد شده معتبر نیست.');
      return;
    }
    setState('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'ثبت ایمیل ناموفق بود');
      setState('success');
      setMessage(data?.message || 'عضویت شما ثبت شد.');
      setEmail('');
    } catch (err) {
      setState('error');
      setMessage(err instanceof Error ? err.message : 'خطای نامشخص');
    }
  }

  const dark = tone === 'dark';

  return (
    <form onSubmit={submit} className="w-full">
      <div
        className={`flex items-center border-b ${
          dark ? 'border-cream-100/30 focus-within:border-cream-100' : 'border-ink/30 focus-within:border-ink'
        }`}
      >
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state !== 'idle') setState('idle');
          }}
          placeholder="ایمیل شما"
          dir="ltr"
          aria-label="ایمیل"
          className={`w-full bg-transparent py-3 text-[13px] outline-none ${
            dark ? 'text-cream-100 placeholder:text-cream-300/50' : 'text-ink placeholder:text-muted/60'
          }`}
        />
        <button
          type="submit"
          disabled={state === 'loading'}
          className={`flex items-center gap-2 px-3 py-3 text-[12px] transition-colors ${
            dark ? 'text-cream-100 hover:text-white' : 'text-ink hover:text-muted'
          }`}
        >
          {state === 'loading' ? <Loader2 size={15} className="animate-spin" /> : <ArrowLeft size={15} />}
          عضویت
        </button>
      </div>
      {state !== 'idle' ? (
        <p
          className={`mt-2 flex items-center gap-1.5 text-[11.5px] ${
            state === 'success'
              ? dark
                ? 'text-emerald-300'
                : 'text-emerald-700'
              : dark
                ? 'text-rose-300'
                : 'text-rose-600'
          }`}
        >
          {state === 'success' ? <Check size={12} /> : null}
          {message}
        </p>
      ) : null}
    </form>
  );
}
