import { processSteps } from '../../data/content'
import Reveal from '../Reveal'
import Button from '../Button'

function Blueprint() {
  return (
    <svg
      viewBox="0 0 700 420"
      className="pointer-events-none absolute -end-10 top-0 hidden h-full w-[58%] text-ink/[0.10] lg:block"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.9"
      aria-hidden="true"
    >
      <path d="M60 360V120h180v240M240 360V60h220v300M460 360V170h180v190M40 360h630" />
      <path d="M240 120h220M240 200h220M240 280h220M60 200h180M460 250h180" />
      <circle cx="330" cy="120" r="46" />
      <path d="M284 120h92M330 74v92M520 120v-50h70v50" />
      <path d="M60 120 240 60l220 60M240 360h-60v-60M520 360v-40h-40" strokeDasharray="4 6" />
      <path d="M40 40h80M40 40v80" strokeDasharray="2 6" />
    </svg>
  )
}

export default function ProcessSection() {
  return (
    <section id="process" className="relative overflow-hidden bg-ivory py-20 lg:py-28">
      <Blueprint />
      <div className="shell relative grid gap-12 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <span className="h-px w-7 bg-gold-muted" />
            <p className="label text-gold-muted">مراحل همکاری</p>
          </div>
          <h2 className="mt-6 font-display text-[clamp(1.75rem,2.7vw,2.4rem)] font-medium leading-[1.5] text-ink">
            مسیری یکپارچه
            <br />
            از ایده تا اجرا
          </h2>
          <Button to="/services#process" variant="outline-dark" className="mt-9">
            نحوه همکاری ما
          </Button>
        </Reveal>

        <div className="lg:col-span-8 lg:pt-2">
          <div className="relative">
            <span className="absolute bottom-4 start-[17px] top-4 w-px bg-ink/15 lg:bottom-auto lg:left-0 lg:right-0 lg:top-[18px] lg:h-px lg:w-auto" />
            <ol className="relative grid gap-10 lg:grid-cols-5 lg:gap-4">
              {processSteps.map((step, index) => (
                <Reveal as="li" key={step.number} delay={index * 100} className="relative ps-14 lg:ps-0">
                  <span className="absolute start-0 top-0 grid h-9 w-9 place-items-center rounded-full border border-gold bg-ivory text-[12px] font-medium text-gold-muted num lg:relative lg:mb-7">
                    {step.number}
                  </span>
                  <h3 className="text-[14px] font-medium leading-[1.7] text-ink lg:mt-0">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 max-w-[190px] text-[13px] leading-[1.9] text-ink/55">
                    {step.description}
                  </p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
