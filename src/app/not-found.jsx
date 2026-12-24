import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="shell py-20">
      <div className="card mx-auto max-w-md p-10 text-center">
        <p className="text-4xl font-black text-brand">۴۰۴</p>
        <h1 className="mt-3 text-lg font-black text-ink">صفحه مورد نظر پیدا نشد</h1>
        <p className="mt-2 text-xs leading-6 text-muted">
          ممکن است آدرس تغییر کرده باشد یا محصول حذف شده باشد.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Link href="/" className="btn-primary text-xs">
            بازگشت به خانه
          </Link>
          <Link href="/shop" className="btn-ghost text-xs">
            مشاهده فروشگاه
          </Link>
        </div>
      </div>
    </div>
  );
}
