# STRIDE SNEAKERS — working notes

Persian (RTL) sneaker store: `web/` (React 18 + Vite + Tailwind) talks to `server/` (Express + Postgres). Everything runs through `docker-compose.base44.yml`; there are no host language runtimes, so run every command inside a container.

## Run / inspect

```bash
docker compose -f docker-compose.base44.yml up -d --build
docker compose -f docker-compose.base44.yml ps
docker compose -f docker-compose.base44.yml logs -f web api
```

- Web (Vite dev server, live reload): http://localhost:3000 — `/api/*` is proxied to the `api` service.
- API: http://localhost:4000 (`/api/health` is the healthcheck).
- Vite needs `allowedHosts` for the preview proxy; `web/vite.config.js` derives them from `BASE44_SANDBOX_HOST_DOMAIN` / `BASE44_PUBLIC_HOST_SUFFIX` only when `BASE44_PREVIEW_MODE === "1"`. Unset = stock Vite behaviour.
- File watching uses polling only in preview mode (bind mounts otherwise miss changes).

## Database

- `server/src/schema.sql` is idempotent and runs on every API start (`server/src/migrate.js`), followed by `server/src/seed.js`.
- Seeding only fills missing rows: settings use `on conflict do nothing`, products/brands/categories/coupons are skipped when the table already has rows. Editing seed data therefore needs a manual wipe of the affected table.
- Demo accounts (seeded): `admin@stride.dev` / `Stride@2026` (admin panel) and `sara@stride.dev` / `Stride@2026` (customer with one past order).
- Product images are static files in `web/public/images/` referenced by path from `product_images.url`; there is no upload endpoint, the admin product form takes image paths/URLs.

## Non-obvious behaviour

- Auth is a Bearer token (HS256, signed in `server/src/auth.js`) kept in `localStorage` under `stride_token`; `JWT_SECRET` comes from the platform secret store via `/run/base44/app.env`, with a dev fallback so the API still boots.
- Cart lives in `localStorage` (`stride_cart_v1`), wishlist syncs to the server for logged-in users and falls back to `localStorage` for guests.
- There is **no payment gateway**. Checkout creates an order with `payment_status = 'unpaid'` and `payment_method = 'demo'`; the UI must always say the payment is a test/demo and never show a completed payment.
- Order creation recomputes prices and stock server-side (`server/src/routes/orders.js`); client prices are never trusted.
- Free standard shipping from 2,000,000 تومان, otherwise 45,000 تومان; express is 95,000 تومان.

## Checks

There is no automated test suite. Verify changes by:

```bash
curl -s http://localhost:4000/api/health
curl -s "http://localhost:4000/api/products?limit=2"
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/
```

…then exercise the affected screen in the preview (homepage, catalog, product page, cart/checkout, account, `/admin`).
