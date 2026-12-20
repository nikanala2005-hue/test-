import crypto from 'node:crypto';
import { q } from './db.js';

export const SESSION_COOKIE = 'ad_session';
const SESSION_DAYS = 30;

export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  await q(`INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, now() + ($3 || ' days')::interval)`, [
    token,
    userId,
    String(SESSION_DAYS),
  ]);
  return token;
}

export function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
    secure: process.env.NODE_ENV === 'production',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, { path: '/' });
}

export async function currentUser(req) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;
  const { rows } = await q(
    `SELECT u.id, u.first_name, u.last_name, u.email, u.phone, u.role, u.created_at
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token = $1 AND s.expires_at > now() AND u.is_active`,
    [token]
  );
  return rows[0] || null;
}

export const loadUser = ah(async (req, _res, next) => {
  req.user = await currentUser(req);
  next();
});

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'برای انجام این عملیات باید وارد حساب خود شوید.' });
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'دسترسی غیرمجاز' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'این بخش فقط برای مدیران فروشگاه قابل دسترسی است.' });
  next();
}

export function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    firstName: u.first_name,
    lastName: u.last_name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    createdAt: u.created_at,
  };
}

export const slugify = (value) =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '')
    .replace(/-+/g, '-')
    .slice(0, 80);
