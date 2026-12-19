'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { PROVINCES } from '@/lib/constants';
import { useToast } from '@/components/providers/ToastProvider';

type Address = {
  id: string;
  title: string;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  line: string;
  isDefault: boolean;
};

export function AddressManager({ addresses }: { addresses: Address[] }) {
  const [open, setOpen] = useState(addresses.length === 0);
  const [form, setForm] = useState({
    title: '',
    fullName: '',
    phone: '',
    province: 'تهران',
    city: '',
    postalCode: '',
    line: '',
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/account/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'ثبت آدرس ناموفق بود');
      toast({ title: 'آدرس جدید ثبت شد' });
      setForm({ title: '', fullName: '', phone: '', province: 'تهران', city: '', postalCode: '', line: '' });
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : 'خطا', tone: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function remove(id: string) {
    await fetch(`/api/account/addresses?id=${id}`, { method: 'DELETE' });
    toast({ title: 'آدرس حذف شد', tone: 'info' });
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {addresses.length === 0 ? (
        <p className="text-[12.5px] text-muted">هنوز آدرسی ثبت نکرده‌اید.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <li key={address.id} className="relative border border-line p-5">
              <div className="flex items-center justify-between">
                <p className="text-[12.5px] font-medium text-ink">{address.title}</p>
                <button
                  type="button"
                  onClick={() => remove(address.id)}
                  aria-label="حذف آدرس"
                  className="text-muted hover:text-rose-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <p className="mt-2 text-[12px] text-ink">{address.fullName}</p>
              <p className="mt-0.5 text-[11.5px] text-muted" dir="ltr">
                {address.phone}
              </p>
              <p className="mt-2 text-[11.5px] leading-6 text-muted">
                {address.province}، {address.city}
                <br />
                {address.line}
                <br />
                کد پستی: {address.postalCode}
              </p>
              {address.isDefault ? (
                <span className="mt-3 inline-block border border-line px-2 py-0.5 text-[10px] text-muted">
                  آدرس پیش‌فرض
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {open ? (
        <form onSubmit={submit} className="space-y-4 border border-line p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">عنوان آدرس</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="field"
                placeholder="خانه / محل کار"
              />
            </div>
            <div>
              <label className="label">نام گیرنده</label>
              <input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="field"
                required
              />
            </div>
            <div>
              <label className="label">شماره تماس</label>
              <input
                dir="ltr"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="field"
                required
              />
            </div>
            <div>
              <label className="label">استان</label>
              <select
                value={form.province}
                onChange={(e) => setForm({ ...form, province: e.target.value })}
                className="field"
              >
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">شهر</label>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="field"
                required
              />
            </div>
            <div>
              <label className="label">کد پستی</label>
              <input
                dir="ltr"
                value={form.postalCode}
                onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                className="field"
                required
              />
            </div>
          </div>
          <div>
            <label className="label">نشانی کامل</label>
            <textarea
              rows={2}
              value={form.line}
              onChange={(e) => setForm({ ...form, line: e.target.value })}
              className="field resize-none"
              required
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'در حال ثبت…' : 'ثبت آدرس'}
            </button>
            {addresses.length > 0 ? (
              <button type="button" onClick={() => setOpen(false)} className="btn-ghost">
                انصراف
              </button>
            ) : null}
          </div>
        </form>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="btn-outline">
          افزودن آدرس جدید
        </button>
      )}
    </div>
  );
}
