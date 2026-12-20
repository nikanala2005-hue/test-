import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Send, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import Seo from '../components/Seo';

export default function Contact() {
  const { settings } = useSettings();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const data = await api.post('/messages', form);
      toast.success(data.message || 'پیام شما ثبت شد.');
      setForm({ name: '', email: '', subject: '', message: '' });
      setSent(true);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Seo title="تماس با ما" description="راه‌های ارتباط با پشتیبانی اتو درایو." />
      <div className="page-head">
        <div className="container">
          <h1>تماس با ما</h1>
          <div className="breadcrumb">
            <Link to="/">خانه</Link> <span>/</span> <span>تماس با ما</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '30px 0 50px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 360px', gap: 22, alignItems: 'start' }} className="checkout-grid">
          <form className="panel" onSubmit={submit}>
            <div className="panel-head">
              <div>
                <div className="panel-title">ارسال پیام</div>
                <div className="panel-sub">کارشناسان ما در ساعات کاری پاسخگو هستند</div>
              </div>
            </div>
            {sent && <div className="alert alert--success" style={{ marginBottom: 12 }}>پیام شما ثبت شد؛ به‌زودی پاسخ می‌دهیم.</div>}
            <div className="form-grid">
              <div className="field">
                <label>
                  نام و نام خانوادگی <span className="req">*</span>
                </label>
                <input className="input" value={form.name} onChange={update('name')} required />
              </div>
              <div className="field">
                <label>
                  ایمیل <span className="req">*</span>
                </label>
                <input className="input" type="email" value={form.email} onChange={update('email')} required />
              </div>
              <div className="field full">
                <label>موضوع</label>
                <input className="input" value={form.subject} onChange={update('subject')} placeholder="مثلاً: مشاوره انتخاب قطعه" />
              </div>
              <div className="field full">
                <label>
                  متن پیام <span className="req">*</span>
                </label>
                <textarea className="textarea" value={form.message} onChange={update('message')} required />
              </div>
            </div>
            <button type="submit" className="btn btn--primary" style={{ marginTop: 14 }} disabled={sending}>
              {sending ? <Loader2 size={15} className="spin" /> : <Send size={15} />} ارسال پیام
            </button>
          </form>

          <aside className="panel">
            <div className="panel-title" style={{ marginBottom: 14 }}>اطلاعات تماس</div>
            <div className="footer-contact" style={{ color: '#4b4b4b' }}>
              <div>
                <Phone size={15} />
                <span>{settings.phone}</span>
              </div>
              <div>
                <Phone size={15} />
                <span>{settings.mobile}</span>
              </div>
              <div>
                <Mail size={15} />
                <span>{settings.email}</span>
              </div>
              <div>
                <MapPin size={15} />
                <span>{settings.address}</span>
              </div>
              <div>
                <Clock size={15} />
                <span>{settings.work_hours}</span>
              </div>
            </div>
            <div className="hr" />
            <p className="muted" style={{ fontSize: 11.5, lineHeight: 2 }}>
              برای پیگیری سفارش، شماره سفارش خود را در متن پیام ذکر کنید تا سریع‌تر بررسی شود.
            </p>
          </aside>
        </div>
      </div>
    </>
  );
}
