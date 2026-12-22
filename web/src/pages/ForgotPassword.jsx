import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Loader2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { useDocumentTitle } from '../hooks/useReveal.js';
import { AuthShell, AlertBox, FieldError } from './Login.jsx';

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ForgotPassword() {
  useDocumentTitle('فراموشی رمز عبور');

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [apiError, setApiError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setApiError('');
    setMessage('');
    if (!emailRe.test(email.trim())) {
      setError('ایمیل وارد شده معتبر نیست.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const data = await api('/auth/forgot-password', { method: 'POST', body: { email: email.trim() } });
      setMessage(data?.message || 'درخواست شما ثبت شد.');
    } catch (err) {
      setApiError(err.message || 'خطا در ارتباط با سرور. دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="فراموشی رمز عبور"
      subtitle="ایمیل حساب خود را وارد کنید تا راهنمای بازیابی رمز برای شما ارسال شود."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {apiError ? <AlertBox tone="error">{apiError}</AlertBox> : null}

        {message ? (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-[6px] border border-line bg-offwhite px-4 py-3 text-[12.5px] leading-6 text-ink"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
            <span>{message}</span>
          </div>
        ) : null}

        <div>
          <label htmlFor="forgot-email" className="label">
            ایمیل
          </label>
          <input
            id="forgot-email"
            type="email"
            dir="ltr"
            autoComplete="email"
            placeholder="you@example.com"
            className={`field ${error ? 'border-red-400' : ''}`}
            value={email}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'forgot-email-error' : undefined}
            onChange={(e) => setEmail(e.target.value)}
          />
          <FieldError id="forgot-email-error">{error}</FieldError>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
              در حال ارسال...
            </>
          ) : (
            'ارسال راهنمای بازیابی'
          )}
        </button>

        <p className="text-center text-[12.5px] text-muted">
          رمز عبور را به یاد آوردید؟{' '}
          <Link to="/login" className="font-semibold text-ink underline-offset-4 transition-colors hover:text-lime-dark hover:underline">
            وارد شوید
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
