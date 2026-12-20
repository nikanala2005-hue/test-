import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { loadUser } from './auth.js';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import adminRoutes from './routes/admin.js';

const app = express();
const PORT = Number(process.env.PORT) || 8000;

app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));
app.use(cookieParser());
app.use(loadUser);

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'autodrive-api' }));

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', catalogRoutes);
app.use('/api', cartRoutes);
app.use('/api', orderRoutes);
app.use('/api/uploads', express.static(path.join(process.cwd(), 'uploads'), { maxAge: '7d' }));

app.use('/api', (_req, res) => res.status(404).json({ error: 'مسیر مورد نظر یافت نشد.' }));

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  if (status >= 500) console.error('[api]', err);
  res.status(status).json({ error: err.message || 'خطای غیرمنتظره در سرور رخ داد.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[api] AUTO DRIVE API listening on http://0.0.0.0:${PORT}`);
});
