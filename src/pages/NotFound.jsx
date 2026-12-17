import PageMeta from '../components/PageMeta'
import Button from '../components/Button'

export default function NotFound() {
  return (
    <>
      <PageMeta title="صفحه پیدا نشد — ARCOVA" description="صفحه‌ای که به دنبال آن هستید پیدا نشد." />
      <section className="flex min-h-screen items-center bg-ink px-6 py-32 text-white">
        <div className="mx-auto max-w-lg text-center">
          <p className="label text-gold">۴۰۴</p>
          <h1 className="mt-5 font-display text-[clamp(2.4rem,5vw,3.8rem)] font-medium leading-[1.4]">
            این فضا
            <br />
            هنوز وجود ندارد.
          </h1>
          <p className="mt-5 text-[14.5px] leading-[1.9] text-white/50">
            ممکن است صفحه‌ای که به دنبال آن هستید جابه‌جا شده باشد. به استودیو بازگردید و پروژه‌های ما را ببینید.
          </p>
          <div className="mt-9 flex justify-center">
            <Button to="/" variant="light">
              بازگشت به صفحه اصلی
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
