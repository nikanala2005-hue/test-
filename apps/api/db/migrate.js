import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { pool, waitForDb } from '../src/db.js';

const dir = path.dirname(fileURLToPath(import.meta.url));

await waitForDb();
const sql = await readFile(path.join(dir, 'schema.sql'), 'utf8');
await pool.query(sql);
console.log('[migrate] schema is up to date');
await pool.end();
