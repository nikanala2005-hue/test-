'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { money } from '@/lib/format';

export default function AdminProducts({ products, categories }) {
  const router = useRouter();
  const [rows, setRows] = useState(products);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    name: '',
    price: '',
    stock: '10',
    category: categories[0]?.slug ?? 'sneakers',
    image: '/images/p01.jpg',
  });

  const updateRow = (id, patch) =>
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const saveRow = async (row) => {
    setMessage('');
    const response = await fetch(`/api/admin/products/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: row.name,
        price: Number(row.price),
        comparePrice: Number(row.compare_price) || null,
        stock: Number(row.stock),
        isActive: row.is_active,
        badge: row.badge,
      }),
    });
    if (response.ok) {
      setMessage('تغییرات ذخیره شد');
      router.refresh();
    } else {
      setMessage('ذخیره تغییرات ناموفق بود');
    }
  };

  const deactivate = async (id) => {
    const response = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (response.ok) {
      updateRow(id, { is_active: false });
      setMessage('محصول از فروشگاه غیرفعال شد');
      router.refresh();
    }
  };

  const create = async (event) => {
    event.preventDefault();
    setMessage('');
    const response = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name,
        price: Number(form.price),
        stock: Number(form.stock),
        category: form.category,
        image: form.image,
      }),
    });
    const data = await response.json();
    if (response.ok) {
      setForm({ ...form, name: '', price: '' });
      setMessage('محصول جدید اضافه شد');
      router.refresh();
    } else {
      setMessage(data.error ?? 'افزودن محصول ناموفق بود');
    }
  };

  return (
    <section className="card p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-extrabold text-ink">مدیریت محصولات</h2>
        {message ? <span className="text-[11px] font-bold text-emerald-600">{message}</span> : null}
      </div>

      <form onSubmit={create} className="mt-4 grid gap-2 rounded-xl bg-soft p-3 sm:grid-cols-5">
        <input
          required
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
          placeholder="نام محصول"
          className="field h-10 text-xs sm:col-span-2"
        />
        <input
          required
          type="number"
          value={form.price}
          onChange={(event) => setForm({ ...form, price: event.target.value })}
          placeholder="قیمت (تومان)"
          className="field h-10 text-xs"
        />
        <select
          value={form.category}
          onChange={(event) => setForm({ ...form, category: event.target.value })}
          className="field h-10 text-xs"
        >
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-primary h-10 text-xs">
          افزودن محصول
        </button>
      </form>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-right text-xs">
          <thead className="text-[11px] text-muted">
            <tr className="border-b border-slate-100">
              <th className="py-2 font-bold">محصول</th>
              <th className="py-2 font-bold">قیمت</th>
              <th className="py-2 font-bold">موجودی</th>
              <th className="py-2 font-bold">وضعیت</th>
              <th className="py-2 font-bold">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-slate-50">
                <td className="py-2.5">
                  <div className="flex items-center gap-2">
                    <img src={row.image} alt={row.name} className="h-9 w-9 rounded-lg object-cover" />
                    <input
                      value={row.name}
                      onChange={(event) => updateRow(row.id, { name: event.target.value })}
                      className="w-40 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold"
                    />
                  </div>
                </td>
                <td className="py-2.5">
                  <input
                    type="number"
                    value={row.price}
                    onChange={(event) => updateRow(row.id, { price: event.target.value })}
                    className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-[11px]"
                  />
                </td>
                <td className="py-2.5">
                  <input
                    type="number"
                    value={row.stock}
                    onChange={(event) => updateRow(row.id, { stock: event.target.value })}
                    className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-[11px]"
                  />
                </td>
                <td className="py-2.5">
                  <button
                    type="button"
                    onClick={() => updateRow(row.id, { is_active: !row.is_active })}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      row.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {row.is_active ? 'فعال' : 'غیرفعال'}
                  </button>
                </td>
                <td className="py-2.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => saveRow(row)}
                      className="rounded-lg bg-navy px-2.5 py-1 text-[10px] font-bold text-white"
                    >
                      ذخیره
                    </button>
                    <button
                      type="button"
                      onClick={() => deactivate(row.id)}
                      className="rounded-lg border border-rose-200 px-2.5 py-1 text-[10px] font-bold text-rose-500"
                    >
                      حذف
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
