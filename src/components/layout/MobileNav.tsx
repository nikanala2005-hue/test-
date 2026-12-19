'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, X } from 'lucide-react';
import { NAV } from '@/lib/constants';

export function MobileNav({
  open,
  onClose,
  user,
}: {
  open: boolean;
  onClose: () => void;
  user: { name: string; role: string } | null;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[170] lg:hidden" role="dialog" aria-modal="true" aria-label="منو">
      <button type="button" aria-label="بستن منو" onClick={onClose} className="absolute inset-0 animate-fade-in bg-ink-900/40" />
      <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm animate-slide-in-left flex-col bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <span className="font-display text-xl tracking-luxe text-ink">MAJORI</span>
          <button type="button" onClick={onClose} aria-label="بستن" className="text-muted hover:text-ink">
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto">
          <ul className="divide-y divide-line">
            {NAV.map((item) => (
              <li key={item.label}>
                {item.mega ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setExpanded(expanded === item.label ? null : item.label)}
                      className="flex w-full items-center justify-between px-5 py-4 text-[14px] text-ink"
                      aria-expanded={expanded === item.label}
                    >
                      {item.label}
                      <ChevronDown
                        size={16}
                        className={`text-muted transition-transform ${expanded === item.label ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {expanded === item.label ? (
                      <div className="bg-cream-50 px-5 pb-4">
                        {item.mega.columns.map((col) => (
                          <div key={col.title} className="pt-3">
                            <p className="mb-2 text-[11px] text-muted">{col.title}</p>
                            <ul className="space-y-2">
                              {col.links.map((link) => (
                                <li key={link.label}>
                                  <Link
                                    href={link.href}
                                    onClick={onClose}
                                    className="block text-[13px] text-ink/80"
                                  >
                                    {link.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <Link href={item.href} onClick={onClose} className="block px-5 py-4 text-[14px] text-ink">
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-line px-5 py-4">
          {user ? (
            <div className="space-y-3">
              <p className="text-[12px] text-muted">خوش آمدید، {user.name}</p>
              <Link href="/account" onClick={onClose} className="btn-outline w-full">
                حساب کاربری
              </Link>
              {user.role === 'ADMIN' ? (
                <Link href="/admin" onClick={onClose} className="btn-ghost w-full">
                  پنل مدیریت
                </Link>
              ) : null}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link href="/account/login" onClick={onClose} className="btn-primary">
                ورود
              </Link>
              <Link href="/account/register" onClick={onClose} className="btn-outline">
                ثبت‌نام
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
