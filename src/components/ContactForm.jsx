'use client';

import { useState } from 'react';

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', body: '' });
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setStatus('loading');
    setMessage('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'ارسال پیام ناموفق بود');
      setStatus('done');
      setMessage('پیام شما ثبت شد؛ به‌زودی پاسخ می‌دهیم.');
      setForm({ name: '', email: '', subject: '', body: '' });
    } catch (error) {
      setStatus('error');
      setMessage(error.message);
    }
  };

  return (
    <form onSubmit={submit} className="card p-5 sm:p-6">
      <h2 className="text-sm font-extrabold text-ink">ارسال پیام</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-bold text-muted">
          نام شما
          <input
            required
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            className="field mt-1.5"
          />
        </label>
        <label className="text-xs font-bold text-muted">
          ایمیل
          <input
            required
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            className="field mt-1.5"
            dir="ltr"
          />
        </label>
        <label className="text-xs font-bold text-muted sm:col-span-2">
          موضوع
          <input
            value={form.subject}
            onChange={(event) => setForm({ ...form, subject: event.target.value })}
            className="field mt-1.5"
          />
        </label>
        <label className="text-xs font-bold text-muted sm:col-span-2">
          متن پیام
          <textarea
            required
            rows={4}
            value={form.body}
            onChange={(event) => setForm({ ...form, body: event.target.value })}
            className="field mt-1.5 resize-none"
          />
        </label>
      </div>

      {message ? (
        <p className={`mt-3 rounded-xl p-3 text-xs font-bold ${status === 'error' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'}`}>
          {message}
        </p>
      ) : null}

      <button type="submit" disabled={status === 'loading'} className="btn-primary mt-4 text-xs disabled:opacity-70">
        {status === 'loading' ? 'در حال ارسال…' : 'ارسال پیام'}
      </button>
    </form>
  );
}
