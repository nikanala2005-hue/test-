import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus, Loader2, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^09\d{9}$/;

const EMPTY = { firstName: '', lastName: '', email: '', phone: '', password: '', confirm: '' };

export default function Register() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const nextParam = searchParams.get('next') || '/';
  const next = nextParam.startsWith('/') ? nextParam : '/';

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const setField = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setApiError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.firstName.trim()) nextErrors.firstName = 'نام را وارد کنید.';
    else if (form.firstName.trim().length < 2) nextErrors.firstName = 'نام باید حداقل ۲ حرف باشد.';
    if (!form.lastName.trim()) nextErrors.lastName = 'نام خانوادگی را وارد کنید.';
    else if (form.lastName.trim().length < 2) nextErrors.lastName = 'نام خانوادگی باید حداقل ۲ حرف باشد.';
    if (!form.email.trim()) nextErrors.email = 'ایمیل را وارد کنید.';
    else if (!EMAIL_RE.test(form.email.trim())) nextErrors.email = 'قالب ایمیل واردشده صحیح نیست.';
    if (!form.phone.trim()) nextErrors.phone = 'شماره موبایل را وارد کنید.';
    else if (!PHONE_RE.test(form.phone.trim())) nextErrors.phone = 'شماره موبایل باید با ۰۹ شروع شده و ۱۱ رقم باشد.';
    if (form.password.length < 8) nextErrors.password = 'رمز عبور باید حداقل ۸ کاراکتر باشد.';
    if (!form.confirm) nextErrors.confirm = 'تکرار رمز عبور را وارد کنید.';
    else if (form.confirm !== form.password) nextErrors.confirm = 'تکرار رمز عبور با رمز عبور یکسان نیست.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      toast.success('حساب کاربری شما ساخته شد. خوش آمدید!');
      navigate(next, { replace: true });
    } catch (err) {
      setApiError(err.message || 'ثبت‌نام ناموفق بود. لطفاً دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-wrap">
        <div className="auth-head">
          <span className="acc-auth-icon">
            <UserPlus size={22} />
          </span>
          <h1>ساخت حساب کاربری</h1>
          <p>با ثبت‌نام در اتو درایو، خرید و پیگیری سفارش‌ها سریع‌تر انجام می‌شود.</p>
        </div>

        {apiError && (
          <div className="alert alert--error" role="alert" style={{ marginBottom: 14 }}>
            {apiError}
          </div>
        )}

        <form className="auth-stack" onSubmit={submit} noValidate>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="reg-first">نام</label>
              <input
                id="reg-first"
                className="input"
                value={form.firstName}
                onChange={setField('firstName')}
                placeholder="مثلاً علی"
                disabled={submitting}
              />
              {errors.firstName && <span className="field-error">{errors.firstName}</span>}
            </div>
            <div className="field">
              <label htmlFor="reg-last">نام خانوادگی</label>
              <input
                id="reg-last"
                className="input"
                value={form.lastName}
                onChange={setField('lastName')}
                placeholder="مثلاً رضایی"
                disabled={submitting}
              />
              {errors.lastName && <span className="field-error">{errors.lastName}</span>}
            </div>
            <div className="field full">
              <label htmlFor="reg-email">ایمیل</label>
              <input
                id="reg-email"
                className="input"
                type="email"
                dir="ltr"
                autoComplete="email"
                value={form.email}
                onChange={setField('email')}
                placeholder="email@example.com"
                disabled={submitting}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>
            <div className="field full">
              <label htmlFor="reg-phone">شماره موبایل</label>
              <input
                id="reg-phone"
                className="input"
                inputMode="tel"
                dir="ltr"
                autoComplete="tel"
                value={form.phone}
                onChange={setField('phone')}
                placeholder="09xxxxxxxxx"
                disabled={submitting}
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
            <div className="field">
              <label htmlFor="reg-password">رمز عبور</label>
              <input
                id="reg-password"
                className="input"
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={setField('password')}
                placeholder="حداقل ۸ کاراکتر"
                disabled={submitting}
              />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>
            <div className="field">
              <label htmlFor="reg-confirm">تکرار رمز عبور</label>
              <input
                id="reg-confirm"
                className="input"
                type="password"
                autoComplete="new-password"
                value={form.confirm}
                onChange={setField('confirm')}
                placeholder="تکرار رمز عبور"
                disabled={submitting}
              />
              {errors.confirm && <span className="field-error">{errors.confirm}</span>}
            </div>
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
            {submitting ? <Loader2 className="spin" size={16} /> : <UserPlus size={16} />}
            {submitting ? 'در حال ثبت‌نام…' : 'ثبت‌نام'}
          </button>
        </form>

        <div className="auth-foot">
          <span>
            قبلاً ثبت‌نام کرده‌اید؟{' '}
            <Link to={`/login${searchParams.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`}>
              <LogIn size={12} style={{ verticalAlign: -2 }} /> وارد شوید
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}
