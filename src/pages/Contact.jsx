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
  architecture: 'Residential Architecture',
  'residential-construction': 'Construction',
  'commercial-builds': 'Commercial Architecture',
  'interior-design': 'Interior Design',
  'project-management': 'Project Management',
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(values) {
  const errors = {}
  if (values.fullName.trim().length < 2) errors.fullName = 'Please enter your full name.'
  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!emailPattern.test(values.email.trim())) errors.email = 'Please enter a valid email address.'
  if (values.phone.trim() && !/^[+()\d\s-]{7,}$/.test(values.phone.trim()))
    errors.phone = 'Please enter a valid phone number.'
  if (!values.projectType) errors.projectType = 'Please choose a project type.'
  if (values.message.trim().length < 10) errors.message = 'Please tell us a little more about your project.'
  return errors
}

function Field({ label, error, children, className = '' }) {
  return (
    <div className={className}>
      <span className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/50">
        {label}
      </span>
      {children}
      {error && <p className="mt-1.5 text-[11px] text-[#9a3d2b]">{error}</p>}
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
        title="Contact — ARCOVA Architecture & Construction"
        description="Start a conversation with ARCOVA about your residential, commercial or interior project."
      />

      <PageHero
        label="Contact"
        title={
          <>
            Let&rsquo;s Create
            <br />
            Something Lasting.
          </>
        }
        description="Tell us about your site, your ambitions and your timeline. We reply to every inquiry within two working days."
        image="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=2200&q=80"
      />

      <section className="bg-ivory py-16 lg:py-24">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="label text-gold-muted">The studio</p>
            <h2 className="mt-5 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-light leading-tight text-ink">
              A conversation,
              <br />
              not a sales pitch.
            </h2>
            <p className="mt-5 max-w-sm text-[13.5px] leading-relaxed text-ink/60">
              Every project begins with a conversation about place, purpose and budget. Share a few
              details and a principal of the studio will respond personally.
            </p>

            <ul className="mt-9 space-y-5 border-t border-ink/10 pt-8 text-[13px] text-ink/70">
              <li className="flex items-start gap-3.5">
                <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted" />
                <a href={`mailto:${studio.email}`} className="hover:text-ink">
                  {studio.email}
                </a>
              </li>
              <li className="flex items-start gap-3.5">
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted" />
                <a href={studio.phoneHref} className="hover:text-ink">
                  {studio.phone}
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
                  <h3 className="mt-7 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-light leading-tight text-ink">
                    Thank you. Your inquiry is with us.
                  </h3>
                  <p className="mt-4 max-w-md text-[13.5px] leading-relaxed text-ink/60">
                    A member of the studio will be in touch within two working days. Your reference
                    is <span className="font-semibold text-ink">ARCOVA-{reference}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="mt-8 border border-ink/25 px-7 py-4 text-[10px] font-semibold uppercase tracking-label text-ink transition-colors hover:border-gold-muted hover:text-gold-muted"
                  >
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <p className="label text-gold-muted">Project inquiry</p>
                  <div className="mt-7 grid gap-5 sm:grid-cols-2">
                    <Field label="Full name *" error={errors.fullName}>
                      <input
                        type="text"
                        className="field"
                        value={values.fullName}
                        onChange={update('fullName')}
                        placeholder="Your name"
                        autoComplete="name"
                        aria-invalid={Boolean(errors.fullName)}
                      />
                    </Field>
                    <Field label="Email address *" error={errors.email}>
                      <input
                        type="email"
                        className="field"
                        value={values.email}
                        onChange={update('email')}
                        placeholder="you@example.com"
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                      />
                    </Field>
                    <Field label="Phone number" error={errors.phone}>
                      <input
                        type="tel"
                        className="field"
                        value={values.phone}
                        onChange={update('phone')}
                        placeholder="+1 (___) ___-____"
                        autoComplete="tel"
                      />
                    </Field>
                    <Field label="Project location">
                      <input
                        type="text"
                        className="field"
                        value={values.location}
                        onChange={update('location')}
                        placeholder="City, State"
                      />
                    </Field>
                    <Field label="Project type *" error={errors.projectType}>
                      <select
                        className="field appearance-none"
                        value={values.projectType}
                        onChange={update('projectType')}
                        aria-invalid={Boolean(errors.projectType)}
                      >
                        <option value="">Select a project type</option>
                        {projectTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Estimated budget">
                      <select
                        className="field appearance-none"
                        value={values.budget}
                        onChange={update('budget')}
                      >
                        <option value="">Select a range</option>
                        {budgetRanges.map((range) => (
                          <option key={range} value={range}>
                            {range}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Tell us about the project *" error={errors.message} className="sm:col-span-2">
                      <textarea
                        rows={5}
                        className="field resize-none"
                        value={values.message}
                        onChange={update('message')}
                        placeholder="The site, the brief, the timeline — anything that helps us understand your ambitions."
                        aria-invalid={Boolean(errors.message)}
                      />
                    </Field>
                  </div>

                  {status === 'error' && (
                    <p className="mt-5 border border-[#9a3d2b]/30 bg-[#9a3d2b]/5 px-4 py-3 text-[12px] text-[#9a3d2b]">
                      Something went wrong sending your inquiry. Please try again, or email us
                      directly at {studio.email}.
                    </p>
                  )}

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-[10.5px] text-ink/40">
                      Your details are used only to respond to this inquiry.
                    </p>
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="group inline-flex items-center gap-3 bg-ink px-8 py-4 text-[10px] font-semibold uppercase tracking-label text-white transition-colors duration-500 hover:bg-gold hover:text-ink disabled:cursor-wait disabled:opacity-60"
                    >
                      {status === 'submitting' ? 'Sending…' : 'Submit inquiry'}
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
