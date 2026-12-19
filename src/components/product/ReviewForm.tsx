'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Star } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export function ReviewForm({ productId, authenticated }: { productId: string; authenticated: boolean }) {
  const { toast } = useToast();
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [name, setName] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (body.trim().length < 10) {
      toast({ title: 'متن نظر باید حداقل ۱۰ کاراکتر باشد', tone: 'error' });
      return;
    }
    if (!authenticated && name.trim().length < 2) {
      toast({ title: 'نام خود را وارد کنید', tone: 'error' });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, rating, body, authorName: name }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || 'ثبت نظر ناموفق بود');
      }
      setDone(true);
      setBody('');
      toast({ title: 'نظر شما ثبت شد', description: 'دیدگاه شما در صفحه محصول نمایش داده شد.' });
      router.refresh();
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : 'خطا', tone: 'error' });
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="border border-line bg-cream-50 p-5 text-[12.5px] text-muted">
        دیدگاه شما ثبت شد و در فهرست نظرات این محصول نمایش داده شد. سپاس از همراهی شما.
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 border border-line p-5">
      <p className="text-[13px] font-medium text-ink">دیدگاه خود را بنویسید</p>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" onClick={() => setRating(i)} aria-label={`${i} ستاره`}>
            <Star
              size={18}
              className={i <= rating ? 'fill-ink-700 text-ink-700' : 'fill-transparent text-cream-300'}
            />
          </button>
        ))}
        <span className="mr-2 text-[11px] text-muted">{new Intl.NumberFormat('fa-IR').format(rating)} از ۵</span>
      </div>
      {!authenticated ? (
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="نام شما"
          className="field"
          required
        />
      ) : null}
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={4}
        placeholder="تجربه خود از این محصول را بنویسید…"
        className="field resize-none"
        required
      />
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? 'در حال ارسال…' : 'ثبت نظر'}
      </button>
    </form>
  );
}
