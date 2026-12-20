import pg from 'pg';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://autodrive:autodrive@db:5432/autodrive',
  max: 10,
});

export const q = (text, params) => pool.query(text, params);

export async function waitForDb(attempts = 30) {
  for (let i = 0; i < attempts; i++) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (err) {
      if (i === attempts - 1) throw err;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}
