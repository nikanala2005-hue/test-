import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDocumentTitle } from '../hooks/useReveal.js';
import { toEnglishDigits } from '../lib/format.js';
import { AuthShell, AlertBox, FieldError } from './Login.jsx';

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const validatePhone = (value) => {
  const digits = toEnglishDigits(value).replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 11;
};

export default function Register() {
  useDocumentTitle('ثبت‌نام');
  const { register } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 3) next.name = 'نام و نام خانوادگی باید حداقل ۳ کاراکتر باشد.';
    if (!emailRe.test(form.email.trim())) next.email = 'ایمیل وارد شده معتبر نیست.';
    if (!validatePhone(form.phone)) next.phone = 'شماره موبایل باید ۱۰ یا ۱۱ رقم باشد.';
    if (form.password.length < 8) next.password = 'رمز عبور باید حداقل ۸ کاراکتر باشد.';
    if (form.confirm !== form.password) next.confirm = 'تکرار رمز عبور با رمز عبور یکسان نیست.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setApiError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: toEnglishDigits(form.phone).replace(/\D/g, ''),
        password: form.password,
      });
      push({ title: 'خوش آمدید', description: 'حساب شما با موفقیت ساخته شد.', variant: 'success' });
      navigate('/account', { replace: true });
    } catch (err) {
      setApiError(err.message || 'خطا در ارتباط با سرور. دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  const fields = [
    { key: 'name', label: 'نام و نام خانوادگی', type: 'text', autoComplete: 'name', placeholder: 'مثلاً علی رضایی', error: errors.name },
    { key: 'email', label: 'ایمیل', type: 'email', autoComplete: 'email', dir: 'ltr', placeholder: 'you@example.com', error: errors.email },
    { key: 'phone', label: 'شماره موبایل', type: 'tel', autoComplete: 'tel', dir: 'ltr', placeholder: '09123456789', error: errors.phone },
    { key: 'password', label: 'رمز عبور', type: 'password', autoComplete: 'new-password', placeholder: 'حداقل ۸ کاراکتر', error: errors.password },
    { key: 'confirm', label: 'تکرار رمز عبور', type: 'password', autoComplete: 'new-password', placeholder: 'تکرار رمز عبور', error: errors.confirm },
  ];

  return (
    <AuthShell title="ثبت‌نام" subtitle="در چند ثانیه حساب بسازید و از مزایای حساب کاربری استفاده کنید.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {apiError ? <AlertBox tone="error">{apiError}</AlertBox> : null}

        {fields.map((field) => (
          <div key={field.key}>
            <label htmlFor={`register-${field.key}`} className="label">
              {field.label}
            </label>
            <input
              id={`register-${field.key}`}
              type={field.type}
              dir={field.dir}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              className={`field ${field.error ? 'border-red-400' : ''}`}
              value={form[field.key]}
              aria-invalid={Boolean(field.error)}
              aria-describedby={field.error ? `register-${field.key}-error` : undefined}
              onChange={set(field.key)}
            />
            <FieldError id={`register-${field.key}-error`}>{field.error}</FieldError>
          </div>
        ))}

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
              در حال ثبت‌نام...
            </>
          ) : (
            'ساخت حساب کاربری'
          )}
        </button>

        <p className="text-center text-[12.5px] text-muted">
          قبلاً ثبت‌نام کرده‌اید؟{' '}
          <Link to="/login" className="font-semibold text-ink underline-offset-4 transition-colors hover:text-lime-dark hover:underline">
            وارد شوید
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
