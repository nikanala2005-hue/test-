import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageMeta from '../components/PageMeta'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import { CheckIcon, MailIcon, PhoneIcon, PinIcon, socialIcons } from '../components/Icons'
import { budgetRanges, projectTypes, socials, studio } from '../data/content'
import { addInquiry } from '../lib/store'

const emptyForm = {
  fullName: '',
  email: '',
  phone: '',
  projectType: '',
  budget: '',
  location: '',
  message: '',
}

const serviceTypeMap = {
  architecture: 'معماری مسکونی',
  'residential-construction': 'ساخت‌وساز',
  'commercial-builds': 'معماری تجاری',
  'interior-design': 'طراحی داخلی',
  'project-management': 'مدیریت پروژه',
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(values) {
  const errors = {}
  if (values.fullName.trim().length < 2) errors.fullName = 'لطفاً نام و نام خانوادگی خود را کامل وارد کنید.'
  if (!values.email.trim()) errors.email = 'لطفاً نشانی ایمیل خود را وارد کنید.'
  else if (!emailPattern.test(values.email.trim())) errors.email = 'لطفاً یک نشانی ایمیل معتبر وارد کنید.'
  if (values.phone.trim() && !/^[+()\d\s-]{7,}$/.test(values.phone.trim()))
    errors.phone = 'لطفاً یک شماره تماس معتبر وارد کنید.'
  if (!values.projectType) errors.projectType = 'لطفاً نوع پروژه را انتخاب کنید.'
  if (values.message.trim().length < 10) errors.message = 'لطفاً کمی بیشتر درباره پروژه‌تان برایمان بنویسید.'
  return errors
}

function Field({ label, error, children, className = '' }) {
  return (
    <div className={className}>
      <span className="mb-2 block text-[11.5px] font-semibold text-ink/50">{label}</span>
      {children}
      {error && <p className="mt-1.5 text-[11.5px] text-[#9a3d2b]">{error}</p>}
    </div>
  )
}

export default function Contact() {
  const [params] = useSearchParams()
  const [values, setValues] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [reference, setReference] = useState('')

  useEffect(() => {
    const service = params.get('service')
    if (service && serviceTypeMap[service]) {
      setValues((current) => ({ ...current, projectType: serviceTypeMap[service] }))
    }
  }, [params])

  const update = (key) => (event) => {
    setValues((current) => ({ ...current, [key]: event.target.value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setStatus('submitting')
    try {
      await new Promise((resolve) => setTimeout(resolve, 700))
      const record = addInquiry(values)
      setReference(record.id.slice(-6).toUpperCase())
      setValues(emptyForm)
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      <PageMeta
        title="تماس با ما — معماری و ساخت‌وساز ARCOVA"
        description="گفت‌وگویی با ARCOVA درباره پروژه مسکونی، تجاری یا طراحی داخلی خود آغاز کنید."
      />

      <PageHero
        label="تماس با ما"
        title={
          <>
            بیایید با هم چیزی
            <br />
            ماندگار بیافرینیم.
          </>
        }
        description="از سایت پروژه، اهداف و زمان‌بندی خود برایمان بگویید. ما به هر درخواست، حداکثر تا دو روز کاری پاسخ می‌دهیم."
        image="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=2200&q=80"
      />

      <section className="bg-ivory py-16 lg:py-24">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="label text-gold-muted">استودیو</p>
            <h2 className="mt-5 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-medium leading-[1.4] text-ink">
              یک گفت‌وگو،
              <br />
              نه یک متن تبلیغاتی.
            </h2>
            <p className="mt-5 max-w-sm text-[13.5px] leading-[1.9] text-ink/60">
              هر پروژه با گفت‌وگویی درباره مکان، هدف و بودجه آغاز می‌شود. چند جزئیات را با ما در میان
              بگذارید تا یکی از مدیران استودیو شخصاً پاسخ شما را بدهد.
            </p>

            <ul className="mt-9 space-y-5 border-t border-ink/10 pt-8 text-[13px] text-ink/70">
              <li className="flex items-start gap-3.5">
                <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted" />
                <a href={`mailto:${studio.email}`} className="hover:text-ink">
                  <bdi>{studio.email}</bdi>
                </a>
              </li>
              <li className="flex items-start gap-3.5">
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted" />
                <a href={studio.phoneHref} className="hover:text-ink">
                  <bdi>{studio.phone}</bdi>
                </a>
              </li>
              <li className="flex items-start gap-3.5">
                <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted" />
                <span>
                  {studio.address[0]}
                  <br />
                  {studio.address[1]}
                </span>
              </li>
            </ul>

            <p className="mt-7 text-[12.5px] leading-[1.9] text-ink/55">
              ساعات کاری: شنبه تا پنجشنبه، ۹ صبح تا ۶ عصر
            </p>

            <div className="mt-8 flex items-center gap-2.5">
              {socials.map((social) => {
                const Icon = socialIcons[social.label]
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 text-ink/55 transition-colors hover:border-gold-muted hover:text-gold-muted"
                  >
                    <Icon />
                  </a>
                )
              })}
            </div>
          </Reveal>

          <Reveal className="lg:col-span-8" delay={100}>
            <div className="border border-ink/10 bg-[#FAF7F1] p-6 sm:p-9 lg:p-10">
              {status === 'success' ? (
                <div className="flex min-h-[420px] flex-col items-start justify-center">
                  <span className="grid h-12 w-12 place-items-center rounded-full border border-gold-muted text-gold-muted">
                    <CheckIcon />
                  </span>
                  <h3 className="mt-7 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-medium leading-[1.4] text-ink">
                    سپاس از شما. درخواست‌تان به دست ما رسید.
                  </h3>
                  <p className="mt-4 max-w-md text-[13.5px] leading-[1.9] text-ink/60">
                    یکی از اعضای استودیو حداکثر تا دو روز کاری با شما تماس می‌گیرد. کد پیگیری شما{' '}
                    <span className="font-semibold text-ink" dir="ltr">
                      ARCOVA-{reference}
                    </span>{' '}
                    است.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="mt-8 border border-ink/25 px-7 py-4 text-[12px] font-semibold text-ink transition-colors hover:border-gold-muted hover:text-gold-muted"
                  >
                    ارسال درخواست دیگر
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <p className="label text-gold-muted">درخواست پروژه</p>
                  <div className="mt-7 grid gap-5 sm:grid-cols-2">
                    <Field label="نام و نام خانوادگی *" error={errors.fullName}>
                      <input
                        type="text"
                        name="fullName"
                        className="field"
                        value={values.fullName}
                        onChange={update('fullName')}
                        placeholder="نام و نام خانوادگی شما"
                        autoComplete="name"
                        aria-invalid={Boolean(errors.fullName)}
                      />
                    </Field>
                    <Field label="ایمیل *" error={errors.email}>
                      <input
                        type="email"
                        name="email"
                        className="field"
                        value={values.email}
                        onChange={update('email')}
                        placeholder="name@example.com"
                        autoComplete="email"
                        dir="ltr"
                        aria-invalid={Boolean(errors.email)}
                      />
                    </Field>
                    <Field label="شماره تماس" error={errors.phone}>
                      <input
                        type="tel"
                        name="phone"
                        className="field"
                        value={values.phone}
                        onChange={update('phone')}
                        placeholder="+1 (212) 555-0198"
                        autoComplete="tel"
                        dir="ltr"
                      />
                    </Field>
                    <Field label="موقعیت پروژه">
                      <input
                        type="text"
                        name="location"
                        className="field"
                        value={values.location}
                        onChange={update('location')}
                        placeholder="شهر، کشور"
                      />
                    </Field>
                    <Field label="نوع پروژه *" error={errors.projectType}>
                      <select
                        name="projectType"
                        className="field appearance-none"
                        value={values.projectType}
                        onChange={update('projectType')}
                        aria-invalid={Boolean(errors.projectType)}
                      >
                        <option value="">یک نوع پروژه را انتخاب کنید</option>
                        {projectTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="بازه بودجه تقریبی">
                      <select
                        name="budget"
                        className="field appearance-none"
                        value={values.budget}
                        onChange={update('budget')}
                      >
                        <option value="">یک بازه را انتخاب کنید</option>
                        {budgetRanges.map((range) => (
                          <option key={range} value={range}>
                            {range}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="درباره پروژه بنویسید *" error={errors.message} className="sm:col-span-2">
                      <textarea
                        rows={5}
                        name="message"
                        className="field resize-none"
                        value={values.message}
                        onChange={update('message')}
                        placeholder="سایت، خواسته‌ها و زمان‌بندی — هر چیزی که به ما کمک می‌کند اهداف شما را بهتر درک کنیم."
                        aria-invalid={Boolean(errors.message)}
                      />
                    </Field>
                  </div>

                  {status === 'error' && (
                    <p className="mt-5 border border-[#9a3d2b]/30 bg-[#9a3d2b]/5 px-4 py-3 text-[12px] leading-[1.9] text-[#9a3d2b]">
                      ارسال درخواست شما با مشکل روبه‌رو شد. لطفاً دوباره تلاش کنید یا مستقیماً به{' '}
                      <bdi>{studio.email}</bdi> ایمیل بزنید.
                    </p>
                  )}

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-[11px] text-ink/40">
                      اطلاعات شما تنها برای پاسخ‌گویی به همین درخواست استفاده می‌شود.
                    </p>
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="group inline-flex items-center gap-3 bg-ink px-8 py-4 text-[12px] font-semibold text-white transition-colors duration-500 hover:bg-gold hover:text-ink disabled:cursor-wait disabled:opacity-60"
                    >
                      {status === 'submitting' ? 'در حال ارسال…' : 'ارسال درخواست'}
                      {status !== 'submitting' && (
                        <span className="h-px w-5 bg-current transition-all duration-500 group-hover:w-7" />
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
