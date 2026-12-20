import { isStaticDemo, staticRequest } from '../static/api-static';

const BASE = '/api';

async function request(path, options = {}) {
  // The static demo build ships a JSON snapshot instead of a server.
  if (isStaticDemo()) return staticRequest(path, options);
  const { method = 'GET', body } = options;
  const res = await fetch(BASE + path, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const error = new Error(data?.error || 'خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.');
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  del: (path) => request(path, { method: 'DELETE' }),
};

export function qs(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === false) return;
    search.set(key, value === true ? '1' : String(value));
  });
  const str = search.toString();
  return str ? `?${str}` : '';
}
