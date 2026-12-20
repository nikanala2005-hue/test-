import { useEffect, useState } from 'react';
import { Save, KeyRound, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../lib/format';

const PHONE_RE = /^09\d{9}$/;

export default function AccountProfile() {
  const { user, setUser } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [pwSaving, setPwSaving] = useState(false);
  const [pwDone, setPwDone] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({ firstName: user.firstName || '', lastName: user.lastName || '', phone: user.phone || '' });
  }, [user && user.id]);

  const setField = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const setPwField = (key) => (event) => {
    setPw((prev) => ({ ...prev, [key]: event.target.value }));
    setPwErrors((prev) => ({ ...prev, [key]: undefined }));
    setPwDone(false);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.firstName.trim()) next.firstName = 'نام را وارد کنید.';
    if (form.firstName.trim().length < 2) next.firstName = 'نام باید حداقل ۲ حرف باشد.';
    if (!form.lastName.trim()) next.lastName = 'نام خانوادگی را وارد کنید.';
    if (form.lastName.trim().length < 2) next.lastName = 'نام خانوادگی باید حداقل ۲ حرف باشد.';
    if (!form.phone.trim()) next.phone = 'شماره موبایل را وارد کنید.';
    else if (!PHONE_RE.test(form.phone.trim())) next.phone = 'شماره موبایل باید با ۰۹ شروع شده و ۱۱ رقم باشد.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const data = await api.patch('/auth/me', {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
      });
      setUser(data.user);
      toast.success('اطلاعات حساب با موفقیت به‌روزرسانی شد.');
    } catch (err) {
      toast.error(err.message || 'ذخیره اطلاعات ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    const next = {};
    if (!pw.currentPassword) next.currentPassword = 'رمز عبور فعلی را وارد کنید.';
    if (pw.newPassword.length < 8) next.newPassword = 'رمز عبور جدید باید حداقل ۸ کاراکتر باشد.';
    if (!pw.confirm) next.confirm = 'تکرار رمز عبور جدید را وارد کنید.';
    else if (pw.confirm !== pw.newPassword) next.confirm = 'تکرار رمز عبور با رمز جدید یکسان نیست.';
    setPwErrors(next);
    if (Object.keys(next).length) return;

    setPwSaving(true);
    try {
      await api.post('/auth/change-password', {
        currentPassword: pw.currentPassword,
        newPassword: pw.newPassword,
      });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      setPwDone(true);
      toast.success('رمز عبور با موفقیت تغییر کرد.');
    } catch (err) {
      toast.error(err.message || 'تغییر رمز عبور ناموفق بود.');
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <>
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">اطلاعات حساب</h2>
            <p className="panel-sub">نام و شماره تماس خود را به‌روز نگه دارید تا ارسال سفارش‌ها سریع‌تر انجام شود.</p>
          </div>
        </div>
        <form onSubmit={saveProfile} noValidate>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="pf-first">
                نام <span className="req">*</span>
              </label>
              <input
                id="pf-first"
                className="input"
                value={form.firstName}
                onChange={setField('firstName')}
                placeholder="مثلاً علی"
                disabled={saving}
              />
              {errors.firstName && <span className="field-error">{errors.firstName}</span>}
            </div>
            <div className="field">
              <label htmlFor="pf-last">
                نام خانوادگی <span className="req">*</span>
              </label>
              <input
                id="pf-last"
                className="input"
                value={form.lastName}
                onChange={setField('lastName')}
                placeholder="مثلاً رضایی"
                disabled={saving}
              />
              {errors.lastName && <span className="field-error">{errors.lastName}</span>}
            </div>
            <div className="field">
              <label htmlFor="pf-phone">
                شماره موبایل <span className="req">*</span>
              </label>
              <input
                id="pf-phone"
                className="input"
                inputMode="tel"
                dir="ltr"
                value={form.phone}
                onChange={setField('phone')}
                placeholder="09xxxxxxxxx"
                disabled={saving}
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
            <div className="field">
              <label htmlFor="pf-email">ایمیل</label>
              <input
                id="pf-email"
                className="input"
                value={user ? user.email : ''}
                dir="ltr"
                disabled
                title="ایمیل حساب قابل تغییر نیست."
              />
              <span className="acc-static">ایمیل حساب قابل تغییر نیست.</span>
            </div>
          </div>
          <div className="acc-form-foot">
            <span className="muted" style={{ fontSize: 11.5 }}>
              {user?.createdAt ? `عضو اتو درایو از ${formatDate(user.createdAt)}` : '—'}
            </span>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? <Loader2 className="spin" size={16} /> : <Save size={16} />}
              {saving ? 'در حال ذخیره…' : 'ذخیره تغییرات'}
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">تغییر رمز عبور</h2>
            <p className="panel-sub">برای امنیت بیشتر، رمز عبور خود را به‌صورت دوره‌ای تغییر دهید.</p>
          </div>
        </div>
        {pwDone && (
          <div className="alert alert--success" role="status" style={{ marginBottom: 13 }}>
            رمز عبور حساب شما با موفقیت تغییر کرد. از این پس با رمز جدید وارد شوید.
          </div>
        )}
        <form onSubmit={changePassword} noValidate>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="pw-current">
                رمز عبور فعلی <span className="req">*</span>
              </label>
              <input
                id="pw-current"
                className="input"
                type="password"
                value={pw.currentPassword}
                onChange={setPwField('currentPassword')}
                autoComplete="current-password"
                disabled={pwSaving}
              />
              {pwErrors.currentPassword && <span className="field-error">{pwErrors.currentPassword}</span>}
            </div>
            <div className="field">
              <label htmlFor="pw-new">
                رمز عبور جدید <span className="req">*</span>
              </label>
              <input
                id="pw-new"
                className="input"
                type="password"
                value={pw.newPassword}
                onChange={setPwField('newPassword')}
                autoComplete="new-password"
                disabled={pwSaving}
              />
              {pwErrors.newPassword && <span className="field-error">{pwErrors.newPassword}</span>}
            </div>
            <div className="field">
              <label htmlFor="pw-confirm">
                تکرار رمز عبور جدید <span className="req">*</span>
              </label>
              <input
                id="pw-confirm"
                className="input"
                type="password"
                value={pw.confirm}
                onChange={setPwField('confirm')}
                autoComplete="new-password"
                disabled={pwSaving}
              />
              {pwErrors.confirm && <span className="field-error">{pwErrors.confirm}</span>}
            </div>
          </div>
          <div className="acc-form-foot">
            <span className="muted" style={{ fontSize: 11.5 }}>
              رمز عبور باید حداقل ۸ کاراکتر باشد.
            </span>
            <button type="submit" className="btn btn--dark" disabled={pwSaving}>
              {pwSaving ? <Loader2 className="spin" size={16} /> : <KeyRound size={16} />}
              {pwSaving ? 'در حال تغییر…' : 'تغییر رمز عبور'}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
