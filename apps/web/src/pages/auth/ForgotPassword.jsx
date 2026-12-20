import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Loader2, Mail, LogIn, ExternalLink } from 'lucide-react';
import { api } from '../../lib/api';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!email.trim()) nextErrors.email = 'ایمیل حساب خود را وارد کنید.';
    else if (!EMAIL_RE.test(email.trim())) nextErrors.email = 'قالب ایمیل واردشده صحیح نیست.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const data = await api.post('/auth/forgot-password', { email: email.trim() });
      setResult(data);
    } catch (err) {
      setResult({ message: err.message || 'ارسال درخواست بازیابی ناموفق بود.' });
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
          <h1>فراموشی رمز عبور</h1>
          <p>ایمیل حساب خود را وارد کنید تا مراحل بازیابی رمز عبور آغاز شود.</p>
        </div>

        {result ? (
          <div className="auth-stack">
            <div className="alert alert--info" role="status" style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <Mail size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>{result.message || 'درخواست شما ثبت شد. در صورت وجود حساب با این ایمیل، راهنمای بازیابی ارائه می‌شود.'}</div>
            </div>

            {result.resetPath && (
              <>
                <div className="acc-auth-note">
                  ارسال ایمیل در فروشگاه اتو درایو هنوز فعال نیست؛ بنابراین پیوند بازیابی رمز عبور در همین صفحه در
                  دسترس شما قرار می‌گیرد:
                </div>
                <Link to={result.resetPath} className="acc-reset-link">
                  <span>
                    <ExternalLink size={13} style={{ verticalAlign: -2 }} /> رفتن به صفحهٔ تعیین رمز عبور جدید
                  </span>
                  <code>{result.resetPath}</code>
                </Link>
              </>
            )}

            <div className="auth-foot" style={{ marginTop: 4 }}>
              <span>
                <Link to="/login">
                  <LogIn size={12} style={{ verticalAlign: -2 }} /> بازگشت به صفحهٔ ورود
                </Link>
              </span>
            </div>
          </div>
        ) : (
          <form className="auth-stack" onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="forgot-email">ایمیل</label>
              <input
                id="forgot-email"
                className="input"
                type="email"
                dir="ltr"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="email@example.com"
                disabled={submitting}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
              {submitting ? <Loader2 className="spin" size={16} /> : <KeyRound size={16} />}
              {submitting ? 'در حال ارسال…' : 'بازیابی رمز عبور'}
            </button>
          </form>
        )}

        <div className="auth-foot" style={{ marginTop: 14 }}>
          <span>
            رمز عبور را به یاد آوردید؟ <Link to="/login">وارد شوید</Link>
          </span>
        </div>
      </div>
    </div>
  );
}
