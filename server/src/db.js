import pg from 'pg';

const { Pool } = pg;

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL || 'postgres://stride:stride_dev_pw@db:5432/stride',
});

export const q = (text, params) => pool.query(text, params);
