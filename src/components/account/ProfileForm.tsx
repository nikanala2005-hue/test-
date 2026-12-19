'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/providers/ToastProvider';

export function ProfileForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  const [form, setForm] = useState({ name, phone });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'ذخیره ناموفق بود');
      toast({ title: 'اطلاعات حساب به‌روزرسانی شد' });
      router.refresh();
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : 'خطا', tone: 'error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 border border-line p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">
            نام و نام خانوادگی
          </label>
          <input
            id="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="field"
          />
        </div>
        <div>
          <label className="label" htmlFor="phone">
            شماره موبایل
          </label>
          <input
            id="phone"
            dir="ltr"
            value={form.phone || ''}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="field"
          />
        </div>
      </div>
      <div>
        <label className="label">ایمیل</label>
        <input value={email} dir="ltr" readOnly className="field bg-cream-50 text-muted" />
        <p className="mt-1.5 text-[10.5px] text-muted">ایمیل حساب قابل تغییر نیست.</p>
      </div>
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? 'در حال ذخیره…' : 'ذخیره تغییرات'}
      </button>
    </form>
  );
}
