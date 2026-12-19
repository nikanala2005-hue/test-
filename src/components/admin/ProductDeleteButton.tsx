'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Trash2 } from 'lucide-react';

export function ProductDeleteButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (loading) return;
    if (!window.confirm(`محصول «${name}» حذف شود؟ این عمل قابل بازگشت نیست.`)) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || 'حذف محصول ناموفق بود.');
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حذف محصول ناموفق بود.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleDelete}
        disabled={loading}
        className="inline-flex items-center gap-1 text-[12px] text-rose-700 underline-offset-4 hover:underline disabled:opacity-50"
      >
        {loading ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
        حذف
      </button>
      {error ? <span className="text-[10px] text-rose-700">{error}</span> : null}
    </span>
  );
}