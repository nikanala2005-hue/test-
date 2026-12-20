#!/usr/bin/env node
/**
 * Captures the live AUTO DRIVE API into a single JSON snapshot that the static
 * demo build ships instead of a server.
 *
 * Usage (from apps/web, inside the compose stack):
 *   docker compose -f docker-compose.base44.yml exec -T web node scripts/snapshot-data.mjs
 *
 * Output: apps/web/static-data/demo-data.json
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(HERE, '..', 'static-data');
const OUT_FILE = path.join(OUT_DIR, 'demo-data.json');

const API = process.env.SNAPSHOT_API_URL || 'http://api:8000/api';

const ACCOUNTS = [
  { email: 'admin@autodrive.ir', password: 'Admin@12345', role: 'admin' },
  { email: 'user@autodrive.ir', password: 'User@12345', role: 'customer' },
];

async function call(pathname, { cookie, method = 'GET', body } = {}) {
  const res = await fetch(API + pathname, {
    method,
    headers: {
      ...(cookie ? { cookie } : {}),
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }
  if (!res.ok) throw new Error(`${method} ${pathname} → ${res.status} ${text.slice(0, 200)}`);
  const setCookie = res.headers.getSetCookie?.() ?? [];
  return { data, cookie: setCookie.map((c) => c.split(';')[0]).join('; ') };
}

async function login(email, password) {
  const { data, cookie } = await call('/auth/login', { method: 'POST', body: { email, password } });
  return { user: data.user, cookie };
}

async function main() {
  const snapshot = { generatedAt: new Date().toISOString(), demoAccounts: ACCOUNTS };

  // --- public catalogue -----------------------------------------------------
  const categories = await call('/categories');
  const brands = await call('/brands');
  const vehicles = await call('/vehicles');
  const banners = await call('/banners');
  const reviews = await call('/reviews?limit=24');
  const settings = await call('/settings');
  Object.assign(snapshot, {
    categories: categories.data.items,
    brands: brands.data.items,
    vehicles: vehicles.data.items,
    banners: banners.data.items,
    reviews: reviews.data.items,
    settings: settings.data.settings,
  });

  const products = [];
  for (let page = 1; page <= 10; page += 1) {
    const { data } = await call(`/products?limit=48&page=${page}&sort=relevance`);
    products.push(...data.items);
    if (page >= data.pages) break;
  }
  snapshot.products = products;

  const details = {};
  for (const product of products) {
    const { data } = await call(`/products/${product.slug}`);
    details[product.slug] = data;
  }
  snapshot.productDetails = details;

  // --- customer session -----------------------------------------------------
  const customer = ACCOUNTS.find((a) => a.role === 'customer');
  const customerSession = await login(customer.email, customer.password);
  const customerOrders = await call('/orders', { cookie: customerSession.cookie });
  const customerOrderDetails = {};
  for (const order of customerOrders.data.items) {
    const { data } = await call(`/orders/${order.id}`, { cookie: customerSession.cookie });
    customerOrderDetails[order.id] = data.order;
  }
  const addresses = await call('/addresses', { cookie: customerSession.cookie });
  const wishlist = await call('/wishlist', { cookie: customerSession.cookie });
  Object.assign(snapshot, {
    customerProfile: customerSession.user,
    customerOrders: customerOrders.data.items,
    customerOrderDetails,
    addresses: addresses.data.items,
    wishlist: wishlist.data.items.map((p) => p.id),
  });

  // --- admin session --------------------------------------------------------
  const admin = ACCOUNTS.find((a) => a.role === 'admin');
  const adminSession = await login(admin.email, admin.password);
  const adminGet = async (p) => (await call(p, { cookie: adminSession.cookie })).data;

  const adminOrders = await adminGet('/admin/orders');
  const adminOrderDetails = {};
  for (const order of adminOrders.items.slice(0, 40)) {
    adminOrderDetails[order.id] = (await adminGet(`/admin/orders/${order.id}`)).order;
  }

  const adminReviews = {};
  for (const status of ['', 'pending', 'approved', 'rejected']) {
    adminReviews[status || 'all'] = (await adminGet(`/admin/reviews${status ? `?status=${status}` : ''}`)).items;
  }

  Object.assign(snapshot, {
    adminProfile: adminSession.user,
    admin: {
      stats: await adminGet('/admin/stats'),
      products: (await adminGet('/admin/products')).items,
      orders: adminOrders.items,
      orderDetails: adminOrderDetails,
      customers: (await adminGet('/admin/customers')).items,
      categories: (await adminGet('/admin/categories')).items,
      brands: (await adminGet('/admin/brands')).items,
      banners: (await adminGet('/admin/banners')).items,
      coupons: (await adminGet('/admin/coupons')).items,
      reviews: adminReviews,
      newsletter: (await adminGet('/admin/newsletter')).items,
      messages: (await adminGet('/admin/messages')).items,
      settings: (await adminGet('/admin/settings')).settings,
    },
  });

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(snapshot, null, 1), 'utf8');
  const size = JSON.stringify(snapshot).length;
  console.log(
    `[snapshot] wrote ${path.relative(process.cwd(), OUT_FILE)} — ${products.length} products, ` +
      `${snapshot.customerOrders.length} customer orders, ${snapshot.admin.orders.length} admin orders, ${(size / 1024).toFixed(0)} KB`
  );
}

main().catch((err) => {
  console.error('[snapshot] failed:', err.message);
  process.exit(1);
});
