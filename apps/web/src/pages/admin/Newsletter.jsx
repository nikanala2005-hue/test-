import { useCallback, useEffect, useState } from 'react';
import { Mail, Trash2, RefreshCw, AlertTriangle, Inbox } from 'lucide-react';
import { api } from '../../lib/api';
import { formatNumber, formatDateTime } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export default function AdminNewsletter() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/admin/newsletter');
      setItems(data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (sub) => {
    if (!window.confirm(`از حذف «${sub.email}» از خبرنامه مطمئن هستید؟`)) return;
    setBusy(sub.id);
    try {
      await api.del(`/admin/newsletter/${sub.id}`);
      toast.success('مشترک حذف شد.');
      setItems((prev) => prev.filter((x) => x.id !== sub.id));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>
            <Mail size={20} /> خبرنامه
          </h1>
          <p>{formatNumber(items.length)} مشترک خبرنامه</p>
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'spin' : ''} /> به‌روزرسانی
        </button>
      </div>

      <div className="alert alert--info adm-sk-block">
        ارسال ایمیل گروهی به مشترکان نیازمند اتصال یک سرویس ارسال ایمیل (SMTP) به برنامه است. تا زمان اتصال این سرویس، فقط
        فهرست مشترکان قابل مدیریت است.
      </div>

      {error && (
        <div className="alert alert--error adm-sk-block">
          <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
        </div>
      )}

      {loading ? (
        <div className="panel">
          {Array.from({ length: 5 }).map((_, i) => (
            <div className="skeleton adm-sk-line" key={i} style={{ width: `${90 - i * 6}%` }} />
          ))}
        </div>
      ) : (
        <div className="panel">
          {items.length === 0 ? (
            <div className="empty">
              <Inbox size={30} />
              <h3>مشترکی وجود ندارد</h3>
              ایمیل‌های ثبت‌شده در فرم خبرنامه فروشگاه در این بخش نمایش داده می‌شوند.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>ایمیل</th>
                    <th>تاریخ عضویت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((s) => (
                    <tr key={s.id}>
                      <td dir="ltr" style={{ textAlign: 'right', fontWeight: 600 }}>
                        {s.email}
                      </td>
                      <td>{formatDateTime(s.created_at)}</td>
                      <td>
                        <button type="button" className="adm-icon-btn is-danger" onClick={() => handleDelete(s)} disabled={busy === s.id} aria-label={`حذف ${s.email}`}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </>
  );
}
