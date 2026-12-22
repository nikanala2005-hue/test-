import express from 'express';
import { q } from './db.js';
import { ah } from './serialize.js';
import authRoutes from './routes/auth.js';
import accountRoutes from './routes/account.js';
import productRoutes from './routes/products.js';
import catalogRoutes from './routes/catalog.js';
import orderRoutes from './routes/orders.js';
import newsletterRoutes from './routes/newsletter.js';
import adminRoutes from './routes/admin.js';

const app = express();
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', ah(async (_req, res) => {
  await q('select 1');
  res.json({ ok: true });
}));

app.use('/api/auth', authRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/products', productRoutes);
app.use('/api', catalogRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (_req, res) => res.status(404).json({ error: 'مسیر مورد نظر یافت نشد.' }));

app.use((err, _req, res, _next) => {
  console.error('[api]', err);
  res.status(500).json({ error: err.message || 'خطای غیرمنتظره در سرور.' });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, '0.0.0.0', () => {
  console.log(`[api] listening on 0.0.0.0:${port}`);
});
