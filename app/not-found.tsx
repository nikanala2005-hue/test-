import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-primary-tint text-primary">
        <SearchX size={28} />
      </span>
      <h1 className="mt-4 text-lg font-extrabold">صفحه پیدا نشد</h1>
      <p className="mt-1.5 max-w-sm text-xs leading-6 text-muted">
        آدرسی که دنبال آن بودید وجود ندارد یا حذف شده است. می‌توانید از صفحه اصلی یا محصولات شروع کنید.
      </p>
      <div className="mt-5 flex gap-2">
        <Link href="/" className="btn-primary px-5 py-2.5 text-xs">
          صفحه اصلی
        </Link>
        <Link href="/products" className="btn-outline px-5 py-2.5 text-xs">
          مشاهده محصولات
        </Link>
      </div>
    </div>
  );
}
