import { Pool } from 'pg';

const globalForDb = globalThis;

export const pool =
  globalForDb.__shopPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL ?? 'postgres://shop:shop_dev_password@localhost:5432/shop',
    max: 10,
  });

if (!globalForDb.__shopPool) {
  globalForDb.__shopPool = pool;
}

export function query(text, params) {
  return pool.query(text, params);
}
