import PageMeta from '../components/PageMeta'
import Button from '../components/Button'

export default function NotFound() {
  return (
    <>
      <PageMeta title="Page not found — ARCOVA" description="The page you are looking for could not be found." />
      <section className="flex min-h-screen items-center bg-ink px-6 py-32 text-white">
        <div className="mx-auto max-w-lg text-center">
          <p className="label text-gold">404</p>
          <h1 className="mt-5 font-display text-[clamp(2.4rem,5vw,3.8rem)] font-light leading-tight">
            This space
            <br />
            doesn&rsquo;t exist yet.
          </h1>
          <p className="mt-5 text-[13.5px] leading-relaxed text-white/50">
            The page you are looking for may have moved. Return to the studio and explore our work.
          </p>
          <div className="mt-9 flex justify-center">
            <Button to="/" variant="light">
              Back to home
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
