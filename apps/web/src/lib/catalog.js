import { api } from './api';

// Storefront reference data changes rarely, so Header/Footer/pages share one
// short-lived cache instead of refetching it on every route change.
const TTL = 30_000;
const cache = new Map();

const cached = (key, loader) => {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return Promise.resolve(hit.value);
  return loader().then((value) => {
    cache.set(key, { at: Date.now(), value });
    return value;
  });
};

export const getCategories = () => cached('categories', () => api.get('/categories').then((d) => d.items));
export const getBrands = () => cached('brands', () => api.get('/brands').then((d) => d.items));
export const getVehicles = () => cached('vehicles', () => api.get('/vehicles').then((d) => d.items));

export const invalidateCatalogCache = () => cache.clear();
