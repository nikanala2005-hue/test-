import { defaultStats, projects as seedProjects } from '../data/content'

const KEYS = {
  inquiries: 'arcova.inquiries',
  projects: 'arcova.projects',
  stats: 'arcova.stats',
  session: 'arcova.admin.session',
}

export const ADMIN_PASSCODE = 'arcova2026'

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable — keep the UI responsive */
  }
}

/* ---------------------------------- inquiries --------------------------------- */

export function getInquiries() {
  return read(KEYS.inquiries, [])
}

export function addInquiry(inquiry) {
  const record = {
    id: `inq_${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: 'New',
    ...inquiry,
  }
  write(KEYS.inquiries, [record, ...getInquiries()])
  return record
}

export function updateInquiry(id, patch) {
  const next = getInquiries().map((item) => (item.id === id ? { ...item, ...patch } : item))
  write(KEYS.inquiries, next)
  return next
}

export function deleteInquiry(id) {
  const next = getInquiries().filter((item) => item.id !== id)
  write(KEYS.inquiries, next)
  return next
}

export const inquiryStatuses = ['New', 'In Review', 'Contacted', 'Archived']

/* ---------------------------------- projects ---------------------------------- */

export function getProjects() {
  const custom = read(KEYS.projects, [])
  return [...custom, ...seedProjects]
}

export function getProject(slug) {
  return getProjects().find((project) => project.slug === slug)
}

export function saveProject(project) {
  const custom = read(KEYS.projects, [])
  const slug = project.slug || slugify(project.title)
  const record = {
    ...project,
    slug,
    filter: project.filter || 'مسکونی',
    titlePosition: 'bottom',
    gallery: project.gallery || [],
    description: project.description || [],
    facts: project.facts || [],
  }
  const index = custom.findIndex((item) => item.slug === slug)
  if (index >= 0) custom[index] = { ...custom[index], ...record }
  else custom.unshift(record)
  write(KEYS.projects, custom)
  return record
}

export function deleteProject(slug) {
  write(
    KEYS.projects,
    read(KEYS.projects, []).filter((item) => item.slug !== slug),
  )
}

export function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/\u200c/g, '-')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
}

/* ----------------------------------- stats ----------------------------------- */

export function getStats() {
  return read(KEYS.stats, defaultStats)
}

export function saveStats(stats) {
  write(KEYS.stats, stats)
}

/* ----------------------------------- admin ----------------------------------- */

export function isAdmin() {
  try {
    return window.sessionStorage.getItem(KEYS.session) === '1'
  } catch {
    return false
  }
}

export function signInAdmin(passcode) {
  if (passcode.trim() !== ADMIN_PASSCODE) return false
  try {
    window.sessionStorage.setItem(KEYS.session, '1')
  } catch {
    return false
  }
  return true
}

export function signOutAdmin() {
  try {
    window.sessionStorage.removeItem(KEYS.session)
  } catch {
    /* noop */
  }
}
