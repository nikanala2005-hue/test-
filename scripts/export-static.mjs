#!/usr/bin/env node
/**
 * Exports ARCOVA as a plain static site for a shared-hosting subdomain
 * (DirectAdmin / public_html, no Node.js, no build step on the host).
 *
 *   node scripts/export-static.mjs [output-dir]     # default /tmp/arcova-static
 *
 * What it does:
 *   1. compiles Tailwind to assets/css/main.css
 *   2. prerenders every route to its own .html file through Vite's SSR build
 *   3. rewrites internal links to .html files and downloads every photo to
 *      assets/img/*.webp (Unsplash serves WebP directly)
 *   4. copies the self-hosted fonts and the hero video into assets/
 *
 * The pages stay fully rendered without JavaScript; assets/js/main.js only
 * adds the interactions (menu, reveal, filters, form, hero scrubbing).
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from 'node:fs'
import { deflateRawSync } from 'node:zlib'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { articles, projects } from '../src/data/content.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.resolve(process.argv[2] || '/tmp/arcova-static')
const ssrDir = path.join(root, '.export-ssr')

const faDigits = '۰۱۲۳۴۵۶۷۸۹'
const faNum = (value) => String(value).replace(/\d/g, (d) => faDigits[Number(d)])

/* ------------------------------- page inventory ------------------------------ */

const pages = [
  {
    file: 'index.html',
    url: '/',
    title: 'ARCOVA — معماری و ساخت‌وساز',
    description:
      'آرکووا استودیوی معماری و ساخت‌وساز است؛ خالق فضاهای مسکونی و تجاری ماندگار، از نخستین ایده تا آخرین جزئیات اجرا.',
  },
  {
    file: 'about.html',
    url: '/about',
    title: 'درباره ما — آرکووا | معماری و ساخت‌وساز',
    description:
      'استودیویی در نیویورک از معماران، سازندگان و طراحان که از سال ۲۰۱۱ میلادی معماری مسکونی و تجاریِ ماندگار می‌آفرینند.',
  },
  {
    file: 'services.html',
    url: '/services',
    title: 'خدمات — آرکووا | معماری و ساخت‌وساز',
    description:
      'معماری، ساخت‌وساز مسکونی، پروژه‌های تجاری، طراحی داخلی و مدیریت پروژه — تخصصی یکپارچه از مفهوم تا تکمیل.',
  },
  {
    file: 'projects.html',
    url: '/projects',
    title: 'پروژه‌ها — معماری و ساخت‌وساز ARCOVA',
    description: 'گزیده پروژه‌های مسکونی، تجاری، طراحی داخلی و ویلای لوکس آرکووا در سراسر ایالات متحده.',
  },
  {
    file: 'insights.html',
    url: '/insights',
    title: 'مجله معماری — معماری و ساخت‌وساز ARCOVA',
    description: 'مقالاتی درباره معماری پایدار، خانه‌های انعطاف‌پذیر و مصالحی که محیط ساخته‌شده را شکل می‌دهند.',
  },
  {
    file: 'contact.html',
    url: '/contact',
    title: 'تماس با ما — معماری و ساخت‌وساز ARCOVA',
    description: 'گفت‌وگویی با ARCOVA درباره پروژه مسکونی، تجاری یا طراحی داخلی خود آغاز کنید.',
  },
  {
    file: 'privacy.html',
    url: '/privacy',
    title: 'حریم خصوصی — معماری و ساخت‌وساز ARCOVA',
    description: 'حریم خصوصی آرکووا؛ معماری و ساخت‌وساز.',
  },
  {
    file: 'terms.html',
    url: '/terms',
    title: 'شرایط استفاده — معماری و ساخت‌وساز ARCOVA',
    description: 'شرایط استفاده آرکووا؛ معماری و ساخت‌وساز.',
  },
  {
    file: '404.html',
    url: '/404',
    title: 'صفحه پیدا نشد — ARCOVA',
    description: 'صفحه‌ای که به دنبال آن هستید پیدا نشد.',
  },
  ...projects.map((project) => ({
    file: `project-${project.slug}.html`,
    url: `/projects/${project.slug}`,
    title: `${project.title} — ARCOVA`,
    description: `${project.title}، ${project.location}. ${project.summary}`,
  })),
  ...articles.map((article) => ({
    file: `article-${article.slug}.html`,
    url: `/insights/${article.slug}`,
    title: `${article.title} — مجله معماری ARCOVA`,
    description: article.excerpt,
  })),
]

/* --------------------------------- build ---------------------------------- */

rmSync(out, { recursive: true, force: true })
for (const dir of ['assets/css', 'assets/js', 'assets/img', 'assets/fonts', 'assets/video']) {
  mkdirSync(path.join(out, dir), { recursive: true })
}

console.log('› compiling CSS')
execFileSync('npx', ['tailwindcss', '-i', 'src/index.css', '-o', path.join(out, 'assets/css/main.css'), '--minify'], {
  cwd: root,
  stdio: 'inherit',
})

console.log('› bundling the server renderer')
execFileSync(
  'npx',
  ['vite', 'build', '--ssr', 'src/export/ssr-entry.jsx', '--outDir', '.export-ssr', '--emptyOutDir', '--logLevel', 'warn'],
  { cwd: root, stdio: 'inherit' },
)

/* The app reads a few browser APIs while rendering; give the renderer stubs. */
const noop = () => {}
const mediaQuery = () => ({ matches: false, addEventListener: noop, removeEventListener: noop, addListener: noop, removeListener: noop })
globalThis.window = {
  matchMedia: mediaQuery,
  addEventListener: noop,
  removeEventListener: noop,
  scrollY: 0,
  innerHeight: 900,
  innerWidth: 1440,
  location: { href: 'https://arcova.example/', origin: 'https://arcova.example', pathname: '/', search: '' },
  localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
  sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop },
}
globalThis.localStorage = globalThis.window.localStorage

const { render } = await import(path.join(ssrDir, 'ssr-entry.js'))

/* ------------------------------ html rewriting ----------------------------- */

const images = new Map()

const pageFile = (pathname) => {
  const clean = pathname.replace(/\/+$/, '') || '/'
  const fixed = {
    '/': 'index.html',
    '/about': 'about.html',
    '/services': 'services.html',
    '/projects': 'projects.html',
    '/insights': 'insights.html',
    '/contact': 'contact.html',
    '/privacy': 'privacy.html',
    '/terms': 'terms.html',
    '/admin': 'index.html',
  }[clean]
  if (fixed) return fixed
  const project = clean.match(/^\/projects\/(.+)$/)
  if (project) return `project-${project[1]}.html`
  const article = clean.match(/^\/insights\/(.+)$/)
  if (article) return `article-${article[1]}.html`
  return null
}

const downloads = new Map()

const localImage = (url) => {
  const clean = url.replace(/&amp;/g, '&')
  if (images.has(clean)) return images.get(clean)
  const id = (clean.match(/photo-([\w-]+)/) || [, createHash('md5').update(clean).digest('hex')])[1]
  const width = Math.min(Number((clean.match(/[?&]w=(\d+)/) || [, '1200'])[1]) || 1200, 1920)
  const name = `${id}-${width}.webp`
  images.set(clean, name)
  downloads.set(name, `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=72&fm=webp`)
  return name
}

const rewrite = (html) =>
  html
    /* internal routes → .html files (keeps ?query strings) */
    .replace(/href="(\/[^"]*)"/g, (match, href) => {
      const [, pathname, rest = ''] = href.match(/^([^?#]*)(.*)$/)
      const file = pageFile(pathname)
      if (!file) return match
      return `href="${file}${rest}"`
    })
    /* hero video and poster */
    .replace(/\/video\/([\w.-]+)/g, 'assets/video/$1')
    /* remote photos → local WebP */
    .replace(/https:\/\/images\.unsplash\.com\/[^"'\s)]+/g, (url) => `assets/img/${localImage(url)}`)
    /* prerendered reveal blocks stay readable without JavaScript */
    .replace(/class="reveal /g, 'class="reveal is-visible ')
    /* the statistics keep their real numbers in the markup */
    .replace(
      /<span class="num" data-countup="(\d+)" data-suffix="([^"]*)">[\s\S]*?<\/span>/g,
      (_match, value, suffix) => `<span class="num" data-countup="${value}" data-suffix="${suffix}">${faNum(value)}${suffix}</span>`,
    )

const shell = (page, body) => `<!doctype html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${page.title}</title>
    <meta name="description" content="${page.description}" />
    <meta property="og:title" content="${page.title}" />
    <meta property="og:description" content="${page.description}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="fa_IR" />
    <meta property="og:image" content="assets/img/1512917774080-9991f1c4c750-1920.webp" />
    <meta name="theme-color" content="#111416" />
    <link rel="icon" type="image/svg+xml" href="assets/img/favicon.svg" />
    <link rel="preload" href="assets/fonts/Vazirmatn-Regular.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="assets/fonts/Peyda-Medium.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="assets/css/main.css" />
  </head>
  <body>
    <div id="root">${body}</div>
    <script defer src="assets/js/main.js"></script>
  </body>
</html>
`

console.log(`› rendering ${pages.length} pages`)
for (const page of pages) {
  const html = shell(page, rewrite(render(page.url)))
  writeFileSync(path.join(out, page.file), html)
}

/* ------------------------------ static assets ------------------------------ */

console.log('› copying fonts, video and favicon')
for (const file of readdirSync(path.join(root, 'public/fonts'))) {
  copyFileSync(path.join(root, 'public/fonts', file), path.join(out, 'assets/fonts', file))
}
for (const file of readdirSync(path.join(root, 'public/video'))) {
  copyFileSync(path.join(root, 'public/video', file), path.join(out, 'assets/video', file))
}
copyFileSync(path.join(root, 'public/favicon.svg'), path.join(out, 'assets/img/favicon.svg'))
copyFileSync(path.join(root, 'src/export/main.js'), path.join(out, 'assets/js/main.js'))

/* fonts inside the stylesheet */
const cssPath = path.join(out, 'assets/css/main.css')
writeFileSync(cssPath, readFileSync(cssPath, 'utf8').replace(/url\(["']?\/fonts\//g, 'url(../fonts/'))

console.log(`› downloading ${downloads.size} photos as WebP`)
for (const [name, remote] of downloads) {
  const response = await fetch(remote)
  if (!response.ok) throw new Error(`image failed: ${remote} (${response.status})`)
  writeFileSync(path.join(out, 'assets/img', name), Buffer.from(await response.arrayBuffer()))
}

/* -------------------------------- readme ---------------------------------- */

const listing = readdirSync(out)
  .filter((entry) => entry.endsWith('.html'))
  .sort()

writeFileSync(
  path.join(out, 'README.txt'),
  `ARCOVA — static package
=======================

WHAT THIS IS
  A complete static copy of the ARCOVA website: plain HTML, CSS and JavaScript.
  No Node.js, no npm, no build step and no framework runtime are needed on the
  server. Every page is already rendered into its own .html file.

PAGES (${listing.length} files, all in the root)
${listing.map((file) => `  ${file}`).join('\n')}

FOLDERS
  assets/css/main.css          the single stylesheet (Tailwind, minified)
  assets/js/main.js            the interactions (plain JavaScript, no framework)
  assets/fonts/                Peyda + Vazirmatn (self-hosted woff2)
  assets/img/                  photos as WebP + favicon
  assets/video/                hero video (desktop + mobile) and its poster

EXTERNAL DEPENDENCIES
  None. Everything is local and uses relative paths, so the site also works
  when index.html is opened directly from disk (file://). No CDN, no Google
  Fonts, no analytics.

INTERACTIONS
  Sticky header, mobile menu, scroll reveals, statistics count-up, project
  filters, article search and category filter, contact form validation with a
  Persian success message, and the scroll-scrubbed hero video. All of it runs
  from assets/js/main.js.

  The contact form is a demo: it validates, shows the success panel and keeps
  nothing. To receive real messages, point the form at your mail script or a
  form service (see "FORMS" below).

FORMS
  The form has no action/endpoint. To make it live, either:
    - set action="send.php" method="post" on the <form> in contact.html and add
      your own send.php in public_html, or
    - replace the submit handler in assets/js/main.js with a POST to a form
      service (Formspree, Web3Forms, etc.).

UPLOAD (DirectAdmin)
  1. Log in to DirectAdmin and open File Manager (or use FTP/SFTP).
  2. Enter the subdomain's document root, usually:
       domains/<your-subdomain>/public_html
  3. Upload arcova-static.zip and use "Extract" (or extract locally and upload
     the folder contents).
  4. Make sure index.html sits directly in public_html — not inside another
     folder — and that assets/ is next to it.
  5. Set file permissions to 644 for files and 755 for folders.
  6. Open https://<your-subdomain> in a browser.

  Nothing else to configure: no PHP, no database, no .htaccess rules required.
  If your host allows a custom 404 page, point it at 404.html.

OPENING FROM DISK (file://)
  Every link, script, stylesheet, font and image uses a relative path, so the
  package needs no server to be understood: double-clicking index.html opens the
  home page and all internal links, the menu, the filters, the form and the hero
  work from disk. Two caveats come from the browsers themselves, not from the
  package:
    - Chrome refuses self-hosted webfonts loaded from file://, so the text falls
      back to a system font until the site is served over http(s). Firefox and
      Safari load the bundled fonts.
    - Some browsers refuse to play local video files; from disk the hero shows
      its poster frame instead of the scrubbing video.
  Uploading to the subdomain (or running any local web server) removes both.

NOTES
  - All links are relative and point at the .html files, so the package works
    from a subdomain, a subfolder, or straight from your desktop.
  - The hero video is 5.1 MB (2.4 MB on phones) and is served only on the home
    page; photos are WebP.
  - The local admin dashboard of the development build is not part of this
    static package.
`,
)

rmSync(ssrDir, { recursive: true, force: true })

/* ---------------------------------- zip ----------------------------------- */

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let value = index
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
  return value >>> 0
})
const crc32 = (buffer) => {
  let crc = 0xffffffff
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

const walk = (dir, prefix = '') =>
  readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry)
    return statSync(full).isDirectory() ? walk(full, `${prefix}${entry}/`) : [`${prefix}${entry}`]
  })

const entries = walk(out).sort()
const locals = []
const central = []
let offset = 0

for (const name of entries) {
  const data = readFileSync(path.join(out, name))
  const deflated = deflateRawSync(data, { level: 9 })
  const nameBuffer = Buffer.from(name, 'utf8')
  const crc = crc32(data)

  const local = Buffer.alloc(30)
  local.writeUInt32LE(0x04034b50, 0)
  local.writeUInt16LE(20, 4)
  local.writeUInt16LE(0x0800, 6)
  local.writeUInt16LE(8, 8)
  local.writeUInt16LE(0, 10)
  local.writeUInt16LE(0x21, 12)
  local.writeUInt32LE(crc, 14)
  local.writeUInt32LE(deflated.length, 18)
  local.writeUInt32LE(data.length, 22)
  local.writeUInt16LE(nameBuffer.length, 26)
  local.writeUInt16LE(0, 28)

  const header = Buffer.alloc(46)
  header.writeUInt32LE(0x02014b50, 0)
  header.writeUInt16LE(20, 4)
  header.writeUInt16LE(20, 6)
  header.writeUInt16LE(0x0800, 8)
  header.writeUInt16LE(8, 10)
  header.writeUInt16LE(0, 12)
  header.writeUInt16LE(0x21, 14)
  header.writeUInt32LE(crc, 16)
  header.writeUInt32LE(deflated.length, 20)
  header.writeUInt32LE(data.length, 24)
  header.writeUInt16LE(nameBuffer.length, 28)
  header.writeUInt16LE(0, 30)
  header.writeUInt16LE(0, 32)
  header.writeUInt16LE(0, 34)
  header.writeUInt16LE(0, 36)
  header.writeUInt32LE((0o100644 << 16) >>> 0, 38)
  header.writeUInt32LE(offset, 42)

  locals.push(local, nameBuffer, deflated)
  central.push(header, nameBuffer)
  offset += local.length + nameBuffer.length + deflated.length
}

const centralBuffer = Buffer.concat(central)
const end = Buffer.alloc(22)
end.writeUInt32LE(0x06054b50, 0)
end.writeUInt16LE(0, 4)
end.writeUInt16LE(0, 6)
end.writeUInt16LE(entries.length, 8)
end.writeUInt16LE(entries.length, 10)
end.writeUInt32LE(centralBuffer.length, 12)
end.writeUInt32LE(offset, 16)
end.writeUInt16LE(0, 20)

const zipPath = `${out}.zip`
writeFileSync(zipPath, Buffer.concat([...locals, centralBuffer, end]))
console.log(`› zipped: ${zipPath}`)
console.log(`› done: ${out}`)
