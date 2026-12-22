import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, KeyRound, Loader2, Package, Save, UserRound } from 'lucide-react';
import { api } from '../../lib/api.js';
import { formatNumber, toEnglishDigits } from '../../lib/format.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useDocumentTitle } from '../../hooks/useReveal.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { AlertBox, FieldError } from '../Login.jsx';

export default function Profile() {
  useDocumentTitle('پیشخوان حساب');
  const { user, refresh } = useAuth();
  const { push } = useToast();

  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({ name: '', phone: '' });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileMsg, setProfileMsg] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({ current: '', next: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordMsg, setPasswordMsg] = useState(null);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    let alive = true;
    api('/account')
      .then((res) => {
        if (!alive) return;
        setData(res);
        setProfileForm({ name: res.user?.name || '', phone: res.user?.phone || '' });
      })
      .catch((err) => alive && setLoadError(err.message || 'خطا در دریافت اطلاعات حساب.'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileMsg(null);
    const next = {};
    if (profileForm.name.trim().length < 3) next.name = 'نام و نام خانوادگی باید حداقل ۳ کاراکتر باشد.';
    const phoneDigits = toEnglishDigits(profileForm.phone).replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 11) next.phone = 'شماره موبایل باید ۱۰ یا ۱۱ رقم باشد.';
    setProfileErrors(next);
    if (Object.keys(next).length) return;

    setSavingProfile(true);
    try {
      const res = await api('/account', {
        method: 'PUT',
        body: { name: profileForm.name.trim(), phone: phoneDigits },
      });
      setData((prev) => ({ ...(prev || {}), user: res.user }));
      setProfileMsg({ tone: 'success', text: 'اطلاعات حساب با موفقیت ذخیره شد.' });
      push({ title: 'ذخیره شد', description: 'اطلاعات حساب به‌روزرسانی شد.', variant: 'success' });
      refresh?.();
    } catch (err) {
      setProfileMsg({ tone: 'error', text: err.message || 'خطا در ذخیره اطلاعات.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setPasswordMsg(null);
    const next = {};
    if (!passwordForm.current) next.current = 'رمز عبور فعلی را وارد کنید.';
    if (passwordForm.next.length < 8) next.next = 'رمز عبور جدید باید حداقل ۸ کاراکتر باشد.';
    setPasswordErrors(next);
    if (Object.keys(next).length) return;

    setSavingPassword(true);
    try {
      const res = await api('/account/password', {
        method: 'POST',
        body: { current: passwordForm.current, next: passwordForm.next },
      });
      setPasswordForm({ current: '', next: '' });
      setPasswordMsg({ tone: 'success', text: res?.message || 'رمز عبور با موفقیت تغییر کرد.' });
    } catch (err) {
      setPasswordMsg({ tone: 'error', text: err.message || 'خطا در تغییر رمز عبور.' });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (loadError) {
    return <EmptyState icon={UserRound} title="خطا در دریافت اطلاعات" description={loadError} />;
  }

  const accountUser = data?.user || user || {};
  const counts = data?.counts || { orders: 0, wishlist: 0 };
  const firstName = (accountUser.name || '').trim().split(' ')[0] || 'کاربر';

  const stats = [
    { to: '/account/orders', label: 'تعداد سفارش‌ها', value: counts.orders, icon: Package },
    { to: '/account/wishlist', label: 'تعداد علاقه‌مندی‌ها', value: counts.wishlist, icon: Heart },
  ];

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h2 className="text-[17px] font-extrabold text-ink">سلام، {firstName} 👋</h2>
        <p className="mt-1.5 text-[12.5px] leading-6 text-muted">
          {accountUser.email ? <>ایمیل حساب: <span dir="ltr" className="font-medium text-ink">{accountUser.email}</span></> : null}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.to} to={stat.to} className="card group flex items-center gap-4 p-5 transition-colors hover:border-ink">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-offwhite text-ink transition-colors group-hover:bg-lime-soft">
                <Icon className="h-5 w-5" strokeWidth={1.7} />
              </span>
              <span>
                <span className="block text-[20px] font-extrabold leading-7 text-ink">{formatNumber(stat.value)}</span>
                <span className="block text-[12px] text-muted">{stat.label}</span>
              </span>
            </Link>
          );
        })}
      </div>

      <section className="card p-6" aria-labelledby="profile-info-title">
        <div className="flex items-center gap-2.5">
          <UserRound className="h-[18px] w-[18px] text-ink" strokeWidth={1.8} />
          <h2 id="profile-info-title" className="text-[15px] font-bold text-ink">
            اطلاعات حساب
          </h2>
        </div>
        <form onSubmit={saveProfile} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="label">
              نام و نام خانوادگی
            </label>
            <input
              id="profile-name"
              type="text"
              autoComplete="name"
              className={`field ${profileErrors.name ? 'border-red-400' : ''}`}
              value={profileForm.name}
              aria-invalid={Boolean(profileErrors.name)}
              aria-describedby={profileErrors.name ? 'profile-name-error' : undefined}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
            />
            <FieldError id="profile-name-error">{profileErrors.name}</FieldError>
          </div>
          <div>
            <label htmlFor="profile-phone" className="label">
              شماره موبایل
            </label>
            <input
              id="profile-phone"
              type="tel"
              dir="ltr"
              autoComplete="tel"
              className={`field ${profileErrors.phone ? 'border-red-400' : ''}`}
              value={profileForm.phone}
              aria-invalid={Boolean(profileErrors.phone)}
              aria-describedby={profileErrors.phone ? 'profile-phone-error' : undefined}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
            />
            <FieldError id="profile-phone-error">{profileErrors.phone}</FieldError>
          </div>
          <div className="sm:col-span-2">
            {profileMsg ? <AlertBox tone={profileMsg.tone}>{profileMsg.text}</AlertBox> : null}
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={savingProfile} className="btn-primary">
              {savingProfile ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                  در حال ذخیره...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" strokeWidth={1.8} />
                  ذخیره تغییرات
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      <section className="card p-6" aria-labelledby="profile-password-title">
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-[18px] w-[18px] text-ink" strokeWidth={1.8} />
          <h2 id="profile-password-title" className="text-[15px] font-bold text-ink">
            تغییر رمز عبور
          </h2>
        </div>
        <form onSubmit={savePassword} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-current-password" className="label">
              رمز عبور فعلی
            </label>
            <input
              id="profile-current-password"
              type="password"
              autoComplete="current-password"
              className={`field ${passwordErrors.current ? 'border-red-400' : ''}`}
              value={passwordForm.current}
              aria-invalid={Boolean(passwordErrors.current)}
              aria-describedby={passwordErrors.current ? 'profile-current-password-error' : undefined}
              onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
            />
            <FieldError id="profile-current-password-error">{passwordErrors.current}</FieldError>
          </div>
          <div>
            <label htmlFor="profile-next-password" className="label">
              رمز عبور جدید
            </label>
            <input
              id="profile-next-password"
              type="password"
              autoComplete="new-password"
              placeholder="حداقل ۸ کاراکتر"
              className={`field ${passwordErrors.next ? 'border-red-400' : ''}`}
              value={passwordForm.next}
              aria-invalid={Boolean(passwordErrors.next)}
              aria-describedby={passwordErrors.next ? 'profile-next-password-error' : undefined}
              onChange={(e) => setPasswordForm({ ...passwordForm, next: e.target.value })}
            />
            <FieldError id="profile-next-password-error">{passwordErrors.next}</FieldError>
          </div>
          <div className="sm:col-span-2">
            {passwordMsg ? <AlertBox tone={passwordMsg.tone}>{passwordMsg.text}</AlertBox> : null}
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={savingPassword} className="btn-outline">
              {savingPassword ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                  در حال تغییر...
                </>
              ) : (
                'تغییر رمز عبور'
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
