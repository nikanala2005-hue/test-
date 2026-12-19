'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function AccountLogout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <button
      type="button"
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/');
        router.refresh();
      }}
      className="flex w-full items-center gap-2.5 px-4 py-3 text-[12.5px] text-muted transition-colors hover:bg-cream-50 hover:text-ink"
    >
      {children}
    </button>
  );
}
