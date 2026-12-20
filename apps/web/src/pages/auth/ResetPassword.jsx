import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { KeyRound, Loader2, ShieldCheck, LogIn, AlertCircle } from 'lucide-react';
import { api } from '../../lib/api';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = (searchParams.get('token') || '').trim();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [apiError, setApiError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (password.length < 8) nextErrors.password = 'رمز عبور باید حداقل ۸ کاراکتر باشد.';
    if (!confirm) nextErrors.confirm = 'تکرار رمز عبور را وارد کنید.';
    else if (confirm !== password) nextErrors.confirm = 'تکرار رمز عبور با رمز عبور یکسان نیست.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setApiError('');
    try {
      await api.post('/auth/reset-password', { token, password });
      setDone(true);
    } catch (err) {
      setApiError(err.message || 'تغییر رمز عبور ناموفق بود. لطفاً دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-wrap">
        <div className="auth-head">
          <span className="acc-auth-icon">
            <KeyRound size={22} />
          </span>
          <h1>تعیین رمز عبور جدید</h1>
          <p>رمز عبور جدید خود را برای حساب کاربری اتو درایو وارد کنید.</p>
        </div>

        {!token && (
          <div className="alert alert--error" role="alert" style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 3 }} />
            <div>
              پیوند بازیابی ناقص است و رمز بازیابی (token) در آن دیده نمی‌شود. برای دریافت پیوند جدید به صفحهٔ فراموشی
              رمز عبور بروید:{' '}
              <Link to="/forgot-password" style={{ color: 'inherit', fontWeight: 700, textDecoration: 'underline' }}>
                فراموشی رمز عبور
              </Link>
            </div>
          </div>
        )}

        {done ? (
          <div className="auth-stack">
            <div className="alert alert--success" role="status" style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>رمز عبور حساب شما با موفقیت تغییر کرد. اکنون می‌توانید با رمز عبور جدید وارد شوید.</div>
            </div>
            <Link to="/login" className="btn btn--primary btn--block">
              <LogIn size={16} />
              رفتن به صفحهٔ ورود
            </Link>
          </div>
        ) : (
          token && (
            <form className="auth-stack" onSubmit={submit} noValidate>
              {apiError && (
                <div className="alert alert--error" role="alert">
                  {apiError}
                </div>
              )}

              <div className="field">
                <label htmlFor="reset-password">رمز عبور جدید</label>
                <input
                  id="reset-password"
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((prev) => ({ ...prev, password: undefined }));
                    setApiError('');
                  }}
                  placeholder="حداقل ۸ کاراکتر"
                  disabled={submitting}
                />
                {errors.password && <span className="field-error">{errors.password}</span>}
              </div>

              <div className="field">
                <label htmlFor="reset-confirm">تکرار رمز عبور جدید</label>
                <input
                  id="reset-confirm"
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(event) => {
                    setConfirm(event.target.value);
                    setErrors((prev) => ({ ...prev, confirm: undefined }));
                    setApiError('');
                  }}
                  placeholder="تکرار رمز عبور"
                  disabled={submitting}
                />
                {errors.confirm && <span className="field-error">{errors.confirm}</span>}
              </div>

              <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
                {submitting ? <Loader2 className="spin" size={16} /> : <KeyRound size={16} />}
                {submitting ? 'در حال ذخیره…' : 'ثبت رمز عبور جدید'}
              </button>
            </form>
          )
        )}

        <div className="auth-foot" style={{ marginTop: 14 }}>
          <span>
            حساب ندارید؟ <Link to="/register">ثبت‌نام کنید</Link>
          </span>
        </div>
      </div>
    </div>
  );
}
