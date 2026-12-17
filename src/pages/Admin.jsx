import { useMemo, useState } from 'react'
import PageMeta from '../components/PageMeta'
import {
  ADMIN_PASSCODE,
  deleteInquiry,
  deleteProject,
  getInquiries,
  getProjects,
  getStats,
  inquiryStatuses,
  isAdmin,
  saveProject,
  saveStats,
  signInAdmin,
  signOutAdmin,
  updateInquiry,
} from '../lib/store'
import { projects as seedProjects } from '../data/content'
import { CloseIcon } from '../components/Icons'

function Login({ onSuccess }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (signInAdmin(code)) onSuccess()
    else setError('That access code is not recognised.')
  }

  return (
    <section className="flex min-h-screen items-center bg-ink px-6 py-32 text-white">
      <PageMeta title="Studio Dashboard — ARCOVA" description="ARCOVA studio administration." />
      <div className="mx-auto w-full max-w-md">
        <p className="label text-gold">Studio access</p>
        <h1 className="mt-5 font-display text-4xl font-light">Dashboard</h1>
        <p className="mt-4 text-[13px] leading-relaxed text-white/50">
          This area is reserved for the ARCOVA team. Enter the studio access code to manage
          inquiries, projects and site statistics.
        </p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="block">
            <span className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.2em] text-white/40">
              Access code
            </span>
            <input
              type="password"
              value={code}
              onChange={(event) => {
                setCode(event.target.value)
                setError('')
              }}
              className="field-dark"
              placeholder="Enter access code"
              autoFocus
            />
          </label>
          {error && <p className="text-[12px] text-[#d9a48f]">{error}</p>}
          <button
            type="submit"
            className="w-full bg-gold px-7 py-4 text-[10px] font-semibold uppercase tracking-label text-ink transition-colors hover:bg-[#caa974]"
          >
            Enter dashboard
          </button>
        </form>
        <p className="mt-6 border border-white/10 px-4 py-3 text-[11px] leading-relaxed text-white/35">
          Preview access code: <span className="text-white/60">{ADMIN_PASSCODE}</span>. This is a
          local preview gate; connect a secure authentication provider before publishing.
        </p>
      </div>
    </section>
  )
}

const emptyProject = {
  title: '',
  location: '',
  category: 'Residential Architecture',
  filter: 'Residential',
  year: String(new Date().getFullYear()),
  area: '',
  image: '',
  summary: '',
  descriptionText: '',
}

function Inquiries() {
  const [version, setVersion] = useState(0)
  const [openId, setOpenId] = useState(null)
  const list = useMemo(() => getInquiries(), [version])

  const changeStatus = (id, status) => {
    updateInquiry(id, { status })
    setVersion((value) => value + 1)
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-ink">Inquiries</h2>
        <span className="text-[10px] uppercase tracking-[0.2em] text-ink/40">{list.length} total</span>
      </div>

      {list.length === 0 ? (
        <p className="mt-8 border border-dashed border-ink/15 px-6 py-14 text-center text-[13px] text-ink/45">
          No inquiries yet. Submissions from the contact form appear here.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {list.map((inquiry) => (
            <li key={inquiry.id} className="border border-ink/10 bg-white/60 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[14px] font-medium text-ink">{inquiry.fullName}</p>
                  <p className="mt-1 text-[11.5px] text-ink/50">
                    {inquiry.projectType}
                    {inquiry.budget ? ` · ${inquiry.budget}` : ''}
                    {inquiry.location ? ` · ${inquiry.location}` : ''}
                  </p>
                  <p className="mt-1 text-[10.5px] text-ink/35">
                    {new Date(inquiry.createdAt).toLocaleString()} · ref {inquiry.id.slice(-6).toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={inquiry.status}
                    onChange={(event) => changeStatus(inquiry.id, event.target.value)}
                    className="border border-ink/15 bg-transparent px-3 py-2 text-[11px] text-ink outline-none focus:border-gold-muted"
                    aria-label={`Status for ${inquiry.fullName}`}
                  >
                    {inquiryStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setOpenId(openId === inquiry.id ? null : inquiry.id)}
                    className="border border-ink/15 px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-ink/60 transition-colors hover:border-gold-muted hover:text-gold-muted"
                  >
                    {openId === inquiry.id ? 'Hide' : 'View'}
                  </button>
                  <button
                    type="button"
                    aria-label="Delete inquiry"
                    onClick={() => {
                      if (window.confirm(`Delete the inquiry from ${inquiry.fullName}?`)) {
                        deleteInquiry(inquiry.id)
                        setVersion((value) => value + 1)
                      }
                    }}
                    className="grid h-8 w-8 place-items-center border border-ink/15 text-ink/45 transition-colors hover:border-[#9a3d2b] hover:text-[#9a3d2b]"
                  >
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {openId === inquiry.id && (
                <div className="mt-4 grid gap-4 border-t border-ink/10 pt-4 text-[12.5px] text-ink/70 sm:grid-cols-2">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.2em] text-ink/40">Contact</p>
                    <p className="mt-1">{inquiry.email}</p>
                    {inquiry.phone && <p className="mt-0.5">{inquiry.phone}</p>}
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.2em] text-ink/40">Message</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed">{inquiry.message}</p>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ProjectsAdmin() {
  const [version, setVersion] = useState(0)
  const [form, setForm] = useState(emptyProject)
  const [editing, setEditing] = useState(null)
  const [saved, setSaved] = useState(false)

  const custom = useMemo(
    () => getProjects().filter((project) => !seedProjects.some((seed) => seed.slug === project.slug)),
    [version],
  )

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  const submit = (event) => {
    event.preventDefault()
    if (!form.title.trim() || !form.location.trim()) return
    saveProject({
      ...form,
      slug: editing || undefined,
      description: form.descriptionText
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
      image:
        form.image.trim() ||
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    })
    setForm(emptyProject)
    setEditing(null)
    setSaved(true)
    setVersion((value) => value + 1)
    setTimeout(() => setSaved(false), 2500)
  }

  const startEdit = (project) => {
    setEditing(project.slug)
    setForm({
      title: project.title,
      location: project.location,
      category: project.category,
      filter: project.filter,
      year: project.year,
      area: project.area,
      image: project.image,
      summary: project.summary,
      descriptionText: (project.description || []).join('\n\n'),
    })
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-ink">Added projects</h2>
          <span className="text-[10px] uppercase tracking-[0.2em] text-ink/40">
            {custom.length} custom
          </span>
        </div>
        {custom.length === 0 ? (
          <p className="mt-6 border border-dashed border-ink/15 px-6 py-10 text-center text-[12.5px] text-ink/45">
            No added projects yet. Use the form to publish a new project to the portfolio.
          </p>
        ) : (
          <ul className="mt-6 space-y-3">
            {custom.map((project) => (
              <li
                key={project.slug}
                className="flex items-center gap-4 border border-ink/10 bg-white/60 p-3"
              >
                <img
                  src={project.image}
                  alt=""
                  className="h-14 w-16 shrink-0 object-cover"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium text-ink">{project.title}</p>
                  <p className="text-[11px] text-ink/45">
                    {project.filter} · {project.location} · {project.year}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startEdit(project)}
                  className="text-[10px] uppercase tracking-[0.16em] text-gold-muted hover:text-ink"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete ${project.title}?`)) {
                      deleteProject(project.slug)
                      setVersion((value) => value + 1)
                    }
                  }}
                  className="text-[10px] uppercase tracking-[0.16em] text-ink/40 hover:text-[#9a3d2b]"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-6 text-[11px] leading-relaxed text-ink/40">
          The featured studio projects are part of the site design and are maintained in code.
          Projects published here appear immediately in the portfolio.
        </p>
      </div>

      <form onSubmit={submit} className="lg:col-span-5">
        <h2 className="font-display text-2xl text-ink">
          {editing ? 'Edit project' : 'Add a project'}
        </h2>
        <div className="mt-5 space-y-4">
          <input
            className="field"
            placeholder="Project title *"
            value={form.title}
            onChange={update('title')}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <input
              className="field"
              placeholder="Location *"
              value={form.location}
              onChange={update('location')}
              required
            />
            <input className="field" placeholder="Year" value={form.year} onChange={update('year')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <select className="field" value={form.filter} onChange={update('filter')}>
              {['Residential', 'Commercial', 'Interior Design', 'Luxury Villas'].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <input
              className="field"
              placeholder="Category label"
              value={form.category}
              onChange={update('category')}
            />
          </div>
          <input className="field" placeholder="Scale (e.g. 4,200 sq ft)" value={form.area} onChange={update('area')} />
          <input
            className="field"
            placeholder="Image URL"
            value={form.image}
            onChange={update('image')}
          />
          <input
            className="field"
            placeholder="One-line summary"
            value={form.summary}
            onChange={update('summary')}
          />
          <textarea
            className="field resize-none"
            rows={4}
            placeholder="Description — separate paragraphs with a blank line"
            value={form.descriptionText}
            onChange={update('descriptionText')}
          />
        </div>
        <div className="mt-5 flex items-center gap-4">
          <button
            type="submit"
            className="bg-ink px-6 py-3.5 text-[10px] font-semibold uppercase tracking-label text-white transition-colors hover:bg-gold hover:text-ink"
          >
            {editing ? 'Save changes' : 'Publish project'}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null)
                setForm(emptyProject)
              }}
              className="text-[10px] uppercase tracking-[0.16em] text-ink/45 hover:text-ink"
            >
              Cancel
            </button>
          )}
          {saved && <span className="text-[11px] text-gold-muted">Saved</span>}
        </div>
      </form>
    </div>
  )
}

function Statistics() {
  const [stats, setStats] = useState(getStats)
  const [saved, setSaved] = useState(false)

  const update = (id, key) => (event) => {
    const value = key === 'value' ? Number(event.target.value.replace(/\D/g, '')) : event.target.value
    setStats((current) => current.map((stat) => (stat.id === id ? { ...stat, [key]: value } : stat)))
  }

  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-2xl text-ink">Site statistics</h2>
      <p className="mt-2 text-[12.5px] text-ink/50">
        These figures appear in the statistics panel on the homepage and the About page.
      </p>
      <div className="mt-7 space-y-4">
        {stats.map((stat) => (
          <div key={stat.id} className="grid grid-cols-[1fr_110px_80px] items-center gap-3">
            <span className="text-[12.5px] text-ink/70">{stat.label}</span>
            <input
              type="number"
              min="0"
              className="field"
              value={stat.value}
              onChange={update(stat.id, 'value')}
              aria-label={`${stat.label} value`}
            />
            <input
              className="field"
              value={stat.suffix}
              onChange={update(stat.id, 'suffix')}
              aria-label={`${stat.label} suffix`}
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => {
          saveStats(stats)
          setSaved(true)
          setTimeout(() => setSaved(false), 2500)
        }}
        className="mt-7 bg-ink px-6 py-3.5 text-[10px] font-semibold uppercase tracking-label text-white transition-colors hover:bg-gold hover:text-ink"
      >
        Save statistics
      </button>
      {saved && <span className="ml-4 text-[11px] text-gold-muted">Saved</span>}
    </div>
  )
}

export default function Admin() {
  const [authed, setAuthed] = useState(isAdmin())
  const [tab, setTab] = useState('inquiries')

  if (!authed) return <Login onSuccess={() => setAuthed(true)} />

  const tabs = [
    { id: 'inquiries', label: 'Inquiries' },
    { id: 'projects', label: 'Projects' },
    { id: 'stats', label: 'Statistics' },
  ]

  return (
    <>
      <PageMeta title="Studio Dashboard — ARCOVA" description="ARCOVA studio administration." />
      <section className="bg-ink pb-12 pt-32 text-white">
        <div className="shell flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-gold">Studio dashboard</p>
            <h1 className="mt-4 font-display text-[clamp(2.2rem,4vw,3.2rem)] font-light">
              Good day, studio.
            </h1>
            <p className="mt-2 text-[12px] text-white/45">
              Manage inquiries, portfolio projects and the figures shown across the site.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              signOutAdmin()
              setAuthed(false)
            }}
            className="border border-white/25 px-5 py-3 text-[9.5px] uppercase tracking-[0.2em] text-white/70 transition-colors hover:border-gold hover:text-gold"
          >
            Sign out
          </button>
        </div>
      </section>

      <section className="bg-ivory py-10 lg:py-14">
        <div className="shell">
          <div className="flex gap-8 border-b border-ink/10 pb-4">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors ${
                  tab === item.id ? 'text-gold-muted' : 'text-ink/40 hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-8">
            {tab === 'inquiries' && <Inquiries />}
            {tab === 'projects' && <ProjectsAdmin />}
            {tab === 'stats' && <Statistics />}
          </div>
        </div>
      </section>
    </>
  )
}
