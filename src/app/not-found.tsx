import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-luxe flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="font-display text-[64px] leading-none tracking-luxe text-cream-300">404</p>
      <h1 className="mt-6 text-[22px] font-semibold text-ink">صفحه مورد نظر پیدا نشد</h1>
      <p className="mt-3 max-w-sm text-[12.5px] leading-7 text-muted">
        ممکن است نشانی تغییر کرده باشد یا محصول از مجموعه حذف شده باشد.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn-primary">
          بازگشت به صفحه اصلی
        </Link>
        <Link href="/shop" className="btn-outline">
          مشاهده فروشگاه
        </Link>
      </div>
    </div>
  );
}
