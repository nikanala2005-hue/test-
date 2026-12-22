import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './db.js';
import { seed } from './seed.js';

const here = path.dirname(fileURLToPath(import.meta.url));

export async function migrate() {
  const sql = fs.readFileSync(path.join(here, 'schema.sql'), 'utf8');
  await pool.query(sql);
  await seed();
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('migrate.js');

if (isDirectRun) {
  let tries = 0;
  const run = async () => {
    try {
      await migrate();
      console.log('[db] migrations + seed complete');
      await pool.end();
      process.exit(0);
    } catch (err) {
      tries += 1;
      if (tries > 12) {
        console.error('[db] migration failed', err);
        process.exit(1);
      }
      console.warn(`[db] database not ready (${err.message}) — retrying in 3s`);
      setTimeout(run, 3000);
    }
  };
  run();
}
