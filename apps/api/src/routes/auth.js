import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { q } from '../db.js';
import {
  ah,
  createSession,
  setSessionCookie,
  clearSessionCookie,
  publicUser,
  requireAuth,
  SESSION_COOKIE,
} from '../auth.js';

const router = express.Router();
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

router.post(
  '/register',
  ah(async (req, res) => {
    const { firstName, lastName, email, phone, password } = req.body || {};
    if (!firstName || !lastName) return res.status(400).json({ error: 'نام و نام خانوادگی الزامی است.' });
    if (!emailRe.test(email || '')) return res.status(400).json({ error: 'ایمیل وارد شده معتبر نیست.' });
    if (!password || String(password).length < 8)
      return res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' });
    if (phone && !/^09\d{9}$/.test(phone)) return res.status(400).json({ error: 'شماره موبایل باید با ۰۹ شروع شود.' });

    const exists = await q('SELECT 1 FROM users WHERE email = $1', [String(email).toLowerCase()]);
    if (exists.rowCount) return res.status(409).json({ error: 'این ایمیل قبلاً ثبت شده است. وارد شوید.' });

    const hash = await bcrypt.hash(String(password), 10);
    const { rows } = await q(
      `INSERT INTO users (first_name, last_name, email, phone, password_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, first_name, last_name, email, phone, role, created_at`,
      [firstName, lastName, String(email).toLowerCase(), phone || null, hash]
    );
    const token = await createSession(rows[0].id);
    setSessionCookie(res, token);
    res.status(201).json({ user: publicUser(rows[0]) });
  })
);

router.post(
  '/login',
  ah(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'ایمیل و رمز عبور را وارد کنید.' });
    const { rows } = await q('SELECT * FROM users WHERE email = $1 AND is_active', [String(email).toLowerCase()]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(String(password), user.password_hash)))
      return res.status(401).json({ error: 'ایمیل یا رمز عبور اشتباه است.' });
    const token = await createSession(user.id);
    setSessionCookie(res, token);
    res.json({ user: publicUser(user) });
  })
);

router.post(
  '/logout',
  ah(async (req, res) => {
    const token = req.cookies?.[SESSION_COOKIE];
    if (token) await q('DELETE FROM sessions WHERE token = $1', [token]);
    clearSessionCookie(res);
    res.json({ ok: true });
  })
);

router.get(
  '/me',
  ah(async (req, res) => {
    if (!req.user) return res.status(401).json({ user: null });
    const { rows } = await q(
      'SELECT id, first_name, last_name, email, phone, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    res.json({ user: publicUser(rows[0]) });
  })
);

router.patch(
  '/me',
  requireAuth,
  ah(async (req, res) => {
    const { firstName, lastName, phone } = req.body || {};
    if (!firstName || !lastName) return res.status(400).json({ error: 'نام و نام خانوادگی الزامی است.' });
    if (phone && !/^09\d{9}$/.test(phone)) return res.status(400).json({ error: 'شماره موبایل معتبر نیست.' });
    const { rows } = await q(
      `UPDATE users SET first_name = $1, last_name = $2, phone = $3 WHERE id = $4
       RETURNING id, first_name, last_name, email, phone, role, created_at`,
      [firstName, lastName, phone || null, req.user.id]
    );
    res.json({ user: publicUser(rows[0]) });
  })
);

router.post(
  '/change-password',
  requireAuth,
  ah(async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    if (!newPassword || String(newPassword).length < 8)
      return res.status(400).json({ error: 'رمز جدید باید حداقل ۸ کاراکتر باشد.' });
    const { rows } = await q('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    if (!(await bcrypt.compare(String(currentPassword || ''), rows[0].password_hash)))
      return res.status(400).json({ error: 'رمز عبور فعلی اشتباه است.' });
    await q('UPDATE users SET password_hash = $1 WHERE id = $2', [await bcrypt.hash(String(newPassword), 10), req.user.id]);
    res.json({ ok: true });
  })
);

// Password reset. Without an SMTP provider configured the reset link is returned
// in the response so the flow stays usable in development.
router.post(
  '/forgot-password',
  ah(async (req, res) => {
    const email = String(req.body?.email || '').toLowerCase();
    const { rows } = await q('SELECT id FROM users WHERE email = $1', [email]);
    if (!rows[0]) return res.json({ ok: true, sent: false });
    const token = crypto.randomBytes(24).toString('hex');
    await q(
      `INSERT INTO password_resets (token, user_id, expires_at) VALUES ($1, $2, now() + interval '1 hour')`,
      [token, rows[0].id]
    );
    res.json({
      ok: true,
      sent: false,
      resetPath: `/reset-password?token=${token}`,
      message: 'سرویس ایمیل فروشگاه هنوز متصل نشده است؛ از لینک زیر برای تعیین رمز جدید استفاده کنید.',
    });
  })
);

router.post(
  '/reset-password',
  ah(async (req, res) => {
    const { token, password } = req.body || {};
    if (!password || String(password).length < 8)
      return res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' });
    const { rows } = await q(
      `SELECT user_id FROM password_resets
        WHERE token = $1 AND used_at IS NULL AND expires_at > now()`,
      [String(token || '')]
    );
    if (!rows[0]) return res.status(400).json({ error: 'لینک بازیابی منقضی یا نامعتبر است.' });
    await q('UPDATE users SET password_hash = $1 WHERE id = $2', [
      await bcrypt.hash(String(password), 10),
      rows[0].user_id,
    ]);
    await q('UPDATE password_resets SET used_at = now() WHERE token = $1', [String(token)]);
    await q('DELETE FROM sessions WHERE user_id = $1', [rows[0].user_id]);
    res.json({ ok: true });
  })
);

export default router;
