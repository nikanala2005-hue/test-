# AGENTS.md — working notes for this repository

## What this app is

MAJORI, a Persian-first (RTL) luxury leather-goods store. One Next.js 15 app serves the
storefront (`src/app/(store)`), the admin dashboard (`src/app/admin`) and the API
(`src/app/api`). Data lives in SQLite through Prisma.

## Environment

- Run everything inside the app container: `docker compose -f docker-compose.base44.yml exec -T app sh -lc '<cmd>'`.
  The sandbox host has no Node runtime.
- Startup is self-healing: the container runs `npm install`, `prisma generate`, `prisma db push`
  and `npm run seed` before `next dev`. The seed is idempotent (upserts by slug/email) and safe to
  re-run; it also re-creates product images/variants for each product.
- `prisma/dev.db` is gitignored. Deleting it and restarting re-creates a fresh demo store.
- Type check: `npx tsc --noEmit -p tsconfig.json` inside the container. `next dev` compiles
  per-route, so a route can render while another file still has type errors — run tsc before
  claiming a clean build.

## Conventions

- All user-facing copy is Persian. Use `formatPrice`, `formatNumber`, `formatDate`, `toFa` from
  `src/lib/format.ts` (Persian digits, Toman prices).
- Money is an integer number of Toman. Never store floats.
- Server components read Prisma directly; anything interactive is a client component in
  `src/components`. DB-reading pages set `export const dynamic = 'force-dynamic'`.
- Next 15: `params` and `searchParams` are Promises — always `await` them.
- Design tokens live in `tailwind.config.ts` (cream/ink/muted/line) plus the component classes
  `.btn-primary`, `.btn-outline`, `.btn-ghost`, `.field`, `.label`, `.eyebrow`, `.container-luxe`
  in `src/app/globals.css`. Reuse them instead of new one-off colors.
- Auth: `getSession()` / `getCurrentUser()` / `requireAdmin()` from `src/lib/auth.ts`. Admin API
  routes must return 403 when `requireAdmin()` is null. Never trust client-sent prices.

## Gotchas

- Order totals are recomputed server-side in `src/app/api/orders/route.ts` (price, stock, coupon,
  shipping). Keep that the single source of truth.
- Cart/wishlist live in `localStorage` (`majori:cart:v1`, `majori:wishlist:v1`); the wishlist also
  syncs to `/api/wishlist` for signed-in users.
- Product imagery is local: `public/images/products/*.jpg` (studio shots) and
  `public/images/editorial/*.jpg` (lifestyle/editorial). Keep the 1:1 ratio for product cards.
- `next.config.mjs` appends the sandbox preview origin to `allowedDevOrigins` only when
  `BASE44_PREVIEW_MODE === '1'`; do not hardcode host values.
- Images are served unoptimized (`images.unoptimized`), so no sharp dependency is required.
