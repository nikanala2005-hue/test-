import { useState } from 'react';
import { Mail } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useContent } from '../../context/ContentContext.jsx';

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Newsletter() {
  const { content } = useContent();
  const newsletter = content?.newsletter;
  const { push } = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const value = email.trim();
    if (!emailRe.test(value)) {
      setError('ایمیل وارد شده معتبر نیست.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await api('/newsletter', { method: 'POST', body: { email: value } });
      push({ title: 'عضویت شما ثبت شد', description: data.message });
      setEmail('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!newsletter) return null;

  return (
    <section className="bg-lime-soft">
      <div className="container-x flex flex-col gap-4 py-7 md:flex-row md:items-center md:justify-between md:gap-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink">
            <Mail className="h-4 w-4" strokeWidth={1.6} />
          </div>
          <div>
            <h2 className="text-[15px] font-extrabold text-ink">{newsletter.title}</h2>
            <p className="mt-0.5 text-[11.5px] text-ink/60">{newsletter.description}</p>
          </div>
        </div>

        <form onSubmit={submit} className="w-full md:max-w-md" noValidate>
          <div className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError('');
              }}
              placeholder={newsletter.placeholder}
              aria-label={newsletter.placeholder}
              className="h-10 w-full rounded-[5px] border border-ink/10 bg-white px-3 text-[12px] text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none"
            />
            <button type="submit" disabled={loading} className="btn-primary h-10 shrink-0 px-6">
              {loading ? '...' : newsletter.button}
            </button>
          </div>
          {error ? <p className="mt-1.5 text-[11px] font-medium text-red-600">{error}</p> : null}
        </form>
      </div>
    </section>
  );
}
