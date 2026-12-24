'use client';

export default function LogoutButton({ className = '' }) {
  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  };

  return (
    <button type="button" onClick={logout} className={className || 'btn-ghost text-xs'}>
      خروج از حساب
    </button>
  );
}
