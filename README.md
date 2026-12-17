# ARCOVA — Architecture & Construction

A premium, multi-page website for ARCOVA, a fictional architecture and construction
studio. Built with React, Vite, React Router and Tailwind CSS.

## Pages

- `/` — Home: cinematic hero, floating statistics, featured projects, services, process, insights
- `/about` — Studio story, principles, history, team, achievements
- `/services` — Five detailed services, process overview, consultation CTA
- `/projects` — Filterable portfolio
- `/projects/:slug` — Project detail with gallery and facts
- `/insights` — Searchable editorial index
- `/insights/:slug` — Article with related reading and share links
- `/contact` — Validated inquiry form with confirmation state
- `/admin` — Studio dashboard (inquiries, projects, statistics)
- `/privacy`, `/terms` — Legal pages

## Running locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

## Sandbox / preview

The Base44 preview runs the app through `docker-compose.base44.yml`: a Node 22
container bind-mounts the repository, installs dependencies on start and runs the
Vite dev server on port 3000 (host port 3000). Vite is configured for `0.0.0.0`
and accepts the preview proxy hosts.

```bash
docker compose -f docker-compose.base44.yml up -d
```

## Content & data

- Editorial content (projects, services, process, articles, team, statistics) lives in
  `src/data/content.js`.
- Contact inquiries, admin-added projects and edited statistics persist in the
  browser via `localStorage` (`src/lib/store.js`). There is no server in this build,
  so the contact form and dashboard are a self-contained preview implementation.
- The admin dashboard is gated by a local access code (`arcova2026`, shown on the
  sign-in screen). Replace it with real authentication before publishing.

## Design system

- Charcoal `#111416`, ivory `#F4F0E9`, beige `#E7DFD3`, champagne gold `#B99A68`,
  muted gold `#92764F`, muted gray `#A7A7A2`.
- Cormorant Garamond for display type, Manrope for UI and body copy.
- Reveal animations use IntersectionObserver and respect `prefers-reduced-motion`.
