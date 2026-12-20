import { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Trash2, RefreshCw, AlertTriangle, Inbox, MailCheck, MailOpen, Mail, ExternalLink } from 'lucide-react';
import { api } from '../../lib/api';
import { formatNumber, formatDateTime } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export default function AdminMessages() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/admin/messages');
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

  const toggleRead = async (m) => {
    setBusy(m.id);
    try {
      await api.patch(`/admin/messages/${m.id}`, { isRead: !m.is_read });
      setItems((prev) => prev.map((x) => (x.id === m.id ? { ...x, is_read: !x.is_read } : x)));
      toast.success(m.is_read ? 'پیام به عنوان خوانده‌نشده علامت‌گذاری شد.' : 'پیام به عنوان خوانده‌شده علامت‌گذاری شد.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(null);
    }
  };

  const handleDelete = async (m) => {
    if (!window.confirm(`از حذف پیام «${m.subject || m.name}» مطمئن هستید؟`)) return;
    setBusy(m.id);
    try {
      await api.del(`/admin/messages/${m.id}`);
      toast.success('پیام حذف شد.');
      setItems((prev) => prev.filter((x) => x.id !== m.id));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(null);
    }
  };

  const unread = items.filter((m) => !m.is_read).length;

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h1>
            <MessageSquare size={20} /> پیام‌های تماس
          </h1>
          <p>
            {formatNumber(items.length)} پیام دریافت شده — {formatNumber(unread)} خوانده‌نشده
          </p>
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'spin' : ''} /> به‌روزرسانی
        </button>
      </div>

      <div className="alert alert--info adm-sk-block">
        پاسخ‌گویی مستقیم به مشتریان از داخل پنل نیازمند اتصال سرویس ارسال ایمیل (SMTP) است. تا زمان اتصال، می‌توانید با دکمه
        «پاسخ با ایمیل» پیام را در سرویس ایمیل خود باز کنید.
      </div>

      {error && (
        <div className="alert alert--error adm-sk-block">
          <AlertTriangle size={15} style={{ verticalAlign: '-3px' }} /> {error}
        </div>
      )}

      {loading ? (
        <div className="panel">
          {Array.from({ length: 3 }).map((_, i) => (
            <div className="skeleton adm-sk-line" key={i} style={{ height: 80, width: '100%' }} />
          ))}
        </div>
      ) : (
        <div className="adm-msg-list">
          {items.length === 0 && (
            <div className="panel">
              <div className="empty">
                <Inbox size={30} />
                <h3>پیامی دریافت نشده است</h3>
                پیام‌های ارسالی از فرم «تماس با ما» در این بخش نمایش داده می‌شوند.
              </div>
            </div>
          )}
          {items.map((m) => (
            <article key={m.id} className={`adm-msg${m.is_read ? '' : ' is-unread'}`}>
              <div className="adm-msg-head">
                {m.is_read ? (
                  <MailOpen size={16} style={{ color: 'var(--muted)' }} />
                ) : (
                  <Mail size={16} style={{ color: 'var(--red)' }} />
                )}
                <strong>{m.name}</strong>
                <a href={`mailto:${m.email}`} className="meta" dir="ltr" style={{ textDecoration: 'underline' }}>
                  {m.email}
                </a>
                <span className="meta">{formatDateTime(m.created_at)}</span>
                {!m.is_read && <span className="badge badge--danger">جدید</span>}
              </div>
              {m.subject && <div className="adm-msg-subject">{m.subject}</div>}
              <p className="adm-msg-body">{m.message}</p>
              <div className="adm-msg-foot">
                <a className="btn btn--ghost btn--sm" href={`mailto:${m.email}?subject=${encodeURIComponent(`پاسخ: ${m.subject || 'پیام شما'}`)}`}>
                  <ExternalLink size={13} /> پاسخ با ایمیل
                </a>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => toggleRead(m)} disabled={busy === m.id}>
                  <MailCheck size={13} /> {m.is_read ? 'علامت‌گذاری خوانده‌نشده' : 'علامت‌گذاری خوانده‌شده'}
                </button>
                <button
                  type="button"
                  className="btn btn--sm btn--ghost"
                  style={{ color: '#b3261e' }}
                  onClick={() => handleDelete(m)}
                  disabled={busy === m.id}
                >
                  <Trash2 size={13} /> حذف
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
