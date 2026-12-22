import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import Logo from '../components/layout/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../hooks/useReveal.js';

/** Split layout shared by the auth screens: black brand panel (right in RTL) + white form. */
export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-[100vh] bg-white lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-white lg:flex xl:p-14">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/[0.04]" />
        <div className="pointer-events-none absolute -bottom-32 -left-12 h-96 w-96 rounded-full bg-white/[0.03]" />
        <Logo tone="light" size="lg" className="relative" />
        <div className="relative">
          <p className="max-w-sm text-[26px] font-extrabold leading-[1.7]">
            کتانی اورجینال،
            <br />
            ارسال سریع به سراسر ایران
          </p>
          <p className="mt-4 max-w-sm text-[13px] leading-7 text-white/60">
            هر جفت کفش پیش از ارسال از نظر اصالت و کیفیت بررسی می‌شود؛ خرید مطمئن، بدون واسطه.
          </p>
        </div>
        <p className="relative text-[11px] tracking-[0.2em] text-white/35">STRIDE SNEAKERS</p>
      </aside>

      <main className="flex flex-1 flex-col">
        <div className="flex items-center p-5 lg:hidden">
          <Logo size="sm" />
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-[400px]">
            <h1 className="text-[22px] font-extrabold tracking-tight text-ink">{title}</h1>
            {subtitle ? <p className="mt-1.5 text-[13px] leading-6 text-muted">{subtitle}</p> : null}
            <div className="mt-7">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}

export function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 text-[11.5px] leading-5 text-red-500">
      {children}
    </p>
  );
}

export function AlertBox({ tone = 'error', children }) {
  const tones = {
    error: 'border-red-200 bg-red-50 text-red-700',
    info: 'border-line bg-offwhite text-ink',
    success: 'border-lime/50 bg-lime-soft text-ink',
  };
  return (
    <div role="alert" aria-live="assertive" className={`rounded-[6px] border px-4 py-3 text-[12.5px] leading-6 ${tones[tone]}`}>
      {children}
    </div>
  );
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Login() {
  useDocumentTitle('ورود به حساب');
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '/account';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (!loading && user) return <Navigate to={redirect} replace />;

  const validate = () => {
    const next = {};
    if (!emailRe.test(form.email.trim())) next.email = 'ایمیل وارد شده معتبر نیست.';
    if (!form.password) next.password = 'رمز عبور را وارد کنید.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setApiError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      navigate(redirect, { replace: true });
    } catch (err) {
      setApiError(err.message || 'خطا در ارتباط با سرور. دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="ورود به حساب" subtitle="برای پیگیری سفارش‌ها و علاقه‌مندی‌ها وارد حساب خود شوید.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {apiError ? (
          <AlertBox tone="error">{apiError}</AlertBox>
        ) : null}

        <div>
          <label htmlFor="login-email" className="label">
            ایمیل
          </label>
          <input
            id="login-email"
            type="email"
            dir="ltr"
            autoComplete="email"
            className={`field ${errors.email ? 'border-red-400' : ''}`}
            placeholder="you@example.com"
            value={form.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <FieldError id="login-email-error">{errors.email}</FieldError>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="label">
              رمز عبور
            </label>
            <Link to="/forgot-password" className="mb-1.5 text-[11.5px] font-medium text-muted transition-colors hover:text-ink">
              فراموشی رمز عبور؟
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className={`field pe-10 ${errors.password ? 'border-red-400' : ''}`}
              placeholder="••••••••"
              value={form.password}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'}
              className="absolute inset-y-0 left-0 flex w-10 items-center justify-center text-muted transition-colors hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-4 w-4" strokeWidth={1.7} /> : <Eye className="h-4 w-4" strokeWidth={1.7} />}
            </button>
          </div>
          <FieldError id="login-password-error">{errors.password}</FieldError>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
              در حال ورود...
            </>
          ) : (
            'ورود به حساب'
          )}
        </button>

        <p className="text-center text-[12.5px] text-muted">
          حساب ندارید؟{' '}
          <Link to="/register" className="font-semibold text-ink underline-offset-4 transition-colors hover:text-lime-dark hover:underline">
            ثبت‌نام کنید
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
