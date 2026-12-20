import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, Loader2, UserPlus, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const nextParam = searchParams.get('next') || '/';
  const next = nextParam.startsWith('/') ? nextParam : '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!email.trim()) nextErrors.email = 'ایمیل را وارد کنید.';
    else if (!EMAIL_RE.test(email.trim())) nextErrors.email = 'قالب ایمیل واردشده صحیح نیست.';
    if (!password) nextErrors.password = 'رمز عبور را وارد کنید.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setApiError('');
    try {
      await login(email.trim(), password);
      navigate(next, { replace: true });
    } catch (err) {
      setApiError(err.message || 'ورود ناموفق بود. لطفاً دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-wrap">
        <div className="auth-head">
          <span className="acc-auth-icon">
            <LogIn size={22} />
          </span>
          <h1>ورود به حساب کاربری</h1>
          <p>برای پیگیری سفارش‌ها و مدیریت علاقه‌مندی‌ها وارد شوید.</p>
        </div>

        {apiError && (
          <div className="alert alert--error" role="alert" style={{ marginBottom: 14 }}>
            {apiError}
          </div>
        )}

        <form className="auth-stack" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="login-email">ایمیل</label>
            <input
              id="login-email"
              className="input"
              type="email"
              dir="ltr"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors((prev) => ({ ...prev, email: undefined }));
                setApiError('');
              }}
              placeholder="email@example.com"
              disabled={submitting}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="field">
            <label htmlFor="login-password">رمز عبور</label>
            <input
              id="login-password"
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((prev) => ({ ...prev, password: undefined }));
                setApiError('');
              }}
              placeholder="••••••••"
              disabled={submitting}
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
            {submitting ? <Loader2 className="spin" size={16} /> : <LogIn size={16} />}
            {submitting ? 'در حال ورود…' : 'ورود'}
          </button>
        </form>

        <div className="auth-foot" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span>
            حساب کاربری ندارید؟{' '}
            <Link to={`/register${searchParams.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`}>
              <UserPlus size={12} style={{ verticalAlign: -2 }} /> ثبت‌نام کنید
            </Link>
          </span>
          <span>
            رمز عبور خود را فراموش کرده‌اید؟{' '}
            <Link to="/forgot-password">
              <KeyRound size={12} style={{ verticalAlign: -2 }} /> بازیابی رمز عبور
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}
