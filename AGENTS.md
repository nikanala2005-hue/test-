# AGENTS.md — AUTO DRIVE (اتو درایو)

Persian (RTL) automotive e-commerce store. Monorepo with two apps:

| Path | What it is |
| --- | --- |
| `apps/api` | Express + `pg` REST API (`/api/*`), session-cookie auth, admin routes |
| `apps/web` | React 18 + Vite storefront, customer account and admin panel |

## Run it

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

* `web` → host port **3000** (Vite dev server on 5173, proxies `/api` to the API service)
* `api` → host port **8000**
* `db`  → Postgres 16 (credentials `autodrive/autodrive`, database `autodrive`)

`setup` is a one-shot service: it installs API deps, applies `apps/api/db/schema.sql`
(idempotent) and runs `apps/api/db/seed.js`. The seed skips the catalogue when
products already exist, so restarts never duplicate data.

## Seeded development accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@autodrive.ir` | `Admin@12345` |
| Customer | `user@autodrive.ir` | `User@12345` |

Change these before any real deployment. `user@autodrive.ir` owns eight demo
orders, which is what makes the admin dashboard charts and revenue stats non-empty.

## Non-obvious things worth knowing

* **No payment gateway is connected.** Checkout creates the order with
  `payment_status = 'unpaid'` and never fakes a successful payment. Online payment
  shows an explicit "gateway not connected" notice; an admin marks the order paid
  from `/admin/orders`. Wire a real gateway in `apps/api/src/routes/orders.js`
  (`POST /orders`) before promising online payment.
* **No SMTP provider is connected.** Newsletter subscriptions and contact messages
  are stored in the database and readable in the admin panel, but nothing is emailed.
  `POST /api/auth/forgot-password` therefore returns an in-app `resetPath` instead of
  sending mail; replace that with a real email once SMTP exists.
* **Product imagery:** photographed parts live in `apps/web/public/images/products/*.jpg`.
  Parts without photography use hand-authored technical SVG illustrations
  (`battery.svg`, `rim.svg`, `plugs.svg`, `oil.svg`, `clutch.svg`, `headlight.svg`,
  `mirror.svg`, `accessory.svg`). Replace those SVGs with real photos when available —
  no code change is needed, only the `image`/`gallery` values in the products table.
* **Catalog reference data is cached for 30s** in `apps/web/src/lib/catalog.js`
  (categories, brands, vehicles). Admin edits to those tables can take up to 30
  seconds (or a reload) to show on the storefront. Call `invalidateCatalogCache()`
  if you add a mutation that must reflect instantly.
* **Price unit is Toman**, stored as an integer in `numeric(14,0)`; formatting to
  Persian digits happens in `apps/web/src/lib/format.js`. Never format money inline.
* **Vehicle compatibility** is a `products ↔ vehicles` many-to-many join. The
  `/api/vehicles` payload includes per-model `id`s because the admin product form
  needs them to save `vehicleIds`.
* **Auth** is a `httpOnly` session cookie (`ad_session`) backed by the `sessions`
  table. Admin access is enforced server-side by `requireAdmin` on every
  `/api/admin/*` route — hiding the link is not the protection.

## Verifying a change

* API: `curl http://localhost:8000/api/health`, `curl http://localhost:8000/api/products?limit=2`
* Storefront: open `/`, `/shop`, `/product/<slug>`, `/cart`, `/checkout`
* Admin: sign in as the seeded admin, then `/admin`, `/admin/products`, `/admin/orders`
* Mobile: the storefront switches to a 2-column product grid and a drawer menu under 720px

## Sandbox-only configuration

`apps/web/vite.config.js` relaxes Vite's host check **only** when
`BASE44_PREVIEW_MODE === "1"` (the preview proxy reaches the dev server through a
rotating sandbox hostname). With the variable unset, the default Vite host checking
is preserved. Nothing else in the app is gated on that flag.
