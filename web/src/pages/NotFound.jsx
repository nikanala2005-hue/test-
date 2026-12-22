import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-[64px] font-black leading-none text-line">۴۰۴</p>
      <h1 className="mt-3 text-[18px] font-extrabold text-ink">صفحه مورد نظر پیدا نشد</h1>
      <p className="mt-2 max-w-sm text-[12.5px] leading-6 text-muted">
        ممکن است آدرس تغییر کرده باشد یا محصول حذف شده باشد.
      </p>
      <Link to="/" className="btn-primary mt-6">
        بازگشت به خانه
      </Link>
    </div>
  );
}
