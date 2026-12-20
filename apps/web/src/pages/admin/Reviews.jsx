import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, CheckCircle2, XCircle, Trash2, RefreshCw, AlertTriangle, MessageSquare, ExternalLink } from 'lucide-react';
import { api, qs } from '../../lib/api';
import { formatNumber, formatDateTime } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const STATUS_TABS = [
  { value: '', label: 'همه' },
  { value: 'pending', label: 'در انتظار بررسی' },
  { value: 'approved', label: 'تأیید شده' },
  { value: 'rejected', label: 'رد شده' },
];

const STATUS_BADGES = {
  pending: { label: 'در انتظار بررسی', tone: 'warn' },
  approved: { label: 'تأیید شده', tone: 'success' },
  rejected: { label: 'رد شده', tone: 'danger' },
};

function Stars({ value }) {
  return (
    <span className="adm-stars" aria-label={`${formatNumber(value)} از ۵ ستاره`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={13} fill="currentColor" className={n <= value ? '' : 'off'} />
      ))}
    </span>
  );
}

export default function AdminReviews() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get(`/admin/reviews${qs({ status })}`);
      setItems(data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatusOf = async (review, next) => {
    setBusy(review.id);
    try {
      await api.patch(`/admin/reviews/${review.id}`, { status: next });
      toast.success(next === 'approved' ? 'نظر تأیید شد.' : next === 'rejected' ? 'نظر رد شد.' : 'نظر به حالت در انتظار بازگشت.');
      if (status && status !== next) {
        setItems((prev) => prev.filter((r) => r.id !== review.id));
      } else {
        setItems((prev) => prev.map((r) => (r.id === review.id ? { ...r, status: next } : r)));
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(null);
    }
  };

  const handleDelete = async (review) => {
    if (!window.confirm(`از حذف نظر «${review.title || review.author_name}» مطمئن هستید؟`)) return;
    setBusy(review.id);
    try {
      await api.del(`/admin/reviews/${review.id}`);
      toast.success('نظر حذف شد.');
      setItems((prev) => prev.filter((r) => r.id !== review.id));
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
            <Star size={20} /> مدیریت نظرات
          </h1>
          <p>{formatNumber(items.length)} نظر در نتایج فعلی</p>
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'spin' : ''} /> به‌روزرسانی
        </button>
      </div>

      <div className="adm-tabs adm-tabs-scroll">
        {STATUS_TABS.map((t) => (
          <button key={t.value} type="button" className={`adm-tab${status === t.value ? ' is-active' : ''}`} onClick={() => setStatus(t.value)}>
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="alert alert--error adm-sk-block">
          <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
        </div>
      )}

      {loading ? (
        <div className="panel">
          {Array.from({ length: 4 }).map((_, i) => (
            <div className="skeleton adm-sk-line" key={i} style={{ width: `${90 - i * 6}%` }} />
          ))}
        </div>
      ) : (
        <div className="panel">
          {items.length === 0 ? (
            <div className="empty">
              <MessageSquare size={30} />
              <h3>نظری یافت نشد</h3>
              {status ? 'فیلتر وضعیت را تغییر دهید.' : 'وقتی مشتریان نظر ثبت کنند، در این بخش نمایش داده می‌شود.'}
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>محصول</th>
                    <th>نویسنده</th>
                    <th>امتیاز</th>
                    <th>نظر</th>
                    <th>تاریخ</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <Link to={`/product/${r.product_slug}`} target="_blank" style={{ fontSize: 12, fontWeight: 600 }}>
                          {r.product_name} <ExternalLink size={11} style={{ verticalAlign: '-1px', color: 'var(--muted)' }} />
                        </Link>
                      </td>
                      <td>{r.author_name}</td>
                      <td>
                        <Stars value={r.rating} />
                      </td>
                      <td style={{ maxWidth: 320 }}>
                        {r.title && (
                          <strong style={{ display: 'block', fontSize: 12 }}>{r.title}</strong>
                        )}
                        <span className="muted" style={{ fontSize: 11.5, lineHeight: 1.8 }}>
                          {r.comment}
                        </span>
                      </td>
                      <td>{formatDateTime(r.created_at)}</td>
                      <td>
                        <span className={`badge badge--${(STATUS_BADGES[r.status] || { tone: 'muted' }).tone}`}>
                          {(STATUS_BADGES[r.status] || { label: r.status }).label}
                        </span>
                      </td>
                      <td>
                        <span className="adm-actions">
                          <button
                            type="button"
                            className="adm-icon-btn"
                            onClick={() => setStatusOf(r, 'approved')}
                            disabled={busy === r.id || r.status === 'approved'}
                            title="تأیید نظر"
                          >
                            <CheckCircle2 size={14} />
                          </button>
                          <button
                            type="button"
                            className="adm-icon-btn"
                            onClick={() => setStatusOf(r, 'rejected')}
                            disabled={busy === r.id || r.status === 'rejected'}
                            title="رد نظر"
                          >
                            <XCircle size={14} />
                          </button>
                          <button type="button" className="adm-icon-btn is-danger" onClick={() => handleDelete(r)} disabled={busy === r.id} title="حذف نظر">
                            <Trash2 size={14} />
                          </button>
                        </span>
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
