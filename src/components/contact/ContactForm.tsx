'use client';

import { useState } from 'react';
import { Check, Loader2, Send } from 'lucide-react';

type Field = 'name' | 'email' | 'subject' | 'message';
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const EMPTY: Values = { name: '', email: '', subject: '', message: '' };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = 'نام و نام خانوادگی را کامل وارد کنید.';
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'ایمیل وارد شده معتبر نیست.';
  if (values.subject.trim().length > 120) errors.subject = 'موضوع پیام نباید بیش از ۱۲۰ کاراکتر باشد.';
  if (values.message.trim().length < 10) errors.message = 'متن پیام را کمی کامل‌تر بنویسید (حداقل ۱۰ کاراکتر).';
  return errors;
}

export function ContactForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  function update(field: Field, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (status === 'error' || status === 'success') {
      setStatus('idle');
      setFeedback('');
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus('error');
      setFeedback('لطفاً خطاهای مشخص‌شده را برطرف کنید.');
      return;
    }

    setStatus('loading');
    setFeedback('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; message?: string } | null;

      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || 'ارسال پیام ناموفق بود. لطفاً دوباره تلاش کنید.');
      }

      setStatus('success');
      setFeedback(data?.message || 'پیام شما ثبت شد. همکاران ما در اولین فرصت پاسخ می‌دهند.');
      setValues(EMPTY);
      setErrors({});
    } catch (error) {
      setStatus('error');
      setFeedback(error instanceof Error ? error.message : 'خطای نامشخص، لطفاً دوباره تلاش کنید.');
    }
  }

  if (status === 'success') {
    return (
      <div className="border border-line bg-cream-50 p-8 text-center sm:p-10">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-ink-900 text-ink-900">
          <Check size={18} strokeWidth={1.5} />
        </span>
        <h3 className="mt-5 text-[16px] font-semibold text-ink">پیام شما ثبت شد</h3>
        <p className="mx-auto mt-2 max-w-sm text-[12px] leading-7 text-muted">{feedback}</p>
        <button
          type="button"
          onClick={() => {
            setStatus('idle');
            setFeedback('');
          }}
          className="btn-ghost mt-6"
        >
          ارسال پیام تازه
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="label">
            نام و نام خانوادگی <span className="text-muted">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(event) => update('name', event.target.value)}
            placeholder="مثلاً سارا محمدی"
            aria-invalid={Boolean(errors.name)}
            className={`field ${errors.name ? 'border-rose-300' : ''}`}
          />
          {errors.name ? <p className="mt-1.5 text-[11px] text-rose-600">{errors.name}</p> : null}
        </div>

        <div>
          <label htmlFor="contact-email" className="label">
            ایمیل <span className="text-muted">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            value={values.email}
            onChange={(event) => update('email', event.target.value)}
            placeholder="name@example.com"
            aria-invalid={Boolean(errors.email)}
            className={`field text-left ${errors.email ? 'border-rose-300' : ''}`}
          />
          {errors.email ? <p className="mt-1.5 text-[11px] text-rose-600">{errors.email}</p> : null}
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="label">
          موضوع <span className="text-[10px] font-normal text-muted">(اختیاری)</span>
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          value={values.subject}
          onChange={(event) => update('subject', event.target.value)}
          placeholder="درباره سفارش، محصول یا همکاری"
          className={`field ${errors.subject ? 'border-rose-300' : ''}`}
        />
        {errors.subject ? <p className="mt-1.5 text-[11px] text-rose-600">{errors.subject}</p> : null}
      </div>

      <div>
        <label htmlFor="contact-message" className="label">
          متن پیام <span className="text-muted">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          value={values.message}
          onChange={(event) => update('message', event.target.value)}
          placeholder="سوال یا درخواست خود را بنویسید؛ هرچه دقیق‌تر، پاسخ ما سریع‌تر."
          aria-invalid={Boolean(errors.message)}
          className={`field resize-none leading-7 ${errors.message ? 'border-rose-300' : ''}`}
        />
        {errors.message ? <p className="mt-1.5 text-[11px] text-rose-600">{errors.message}</p> : null}
      </div>

      {status === 'error' && feedback ? (
        <p role="alert" className="border border-rose-200 bg-rose-50 px-4 py-3 text-[11.5px] text-rose-700">
          {feedback}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button type="submit" disabled={status === 'loading'} className="btn-primary group">
          {status === 'loading' ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Send size={14} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
          )}
          {status === 'loading' ? 'در حال ارسال…' : 'ارسال پیام'}
        </button>
        <p className="text-[11px] text-muted">پاسخ‌دهی در ساعات کاری، حداکثر یک روز کاری.</p>
      </div>
    </form>
  );
}

export default ContactForm;
