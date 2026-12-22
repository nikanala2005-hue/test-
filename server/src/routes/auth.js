import express from 'express';
import { q } from '../db.js';
import { ah } from '../serialize.js';
import { checkPassword, hashPassword, publicUser, requireAuth, signToken } from '../auth.js';

const router = express.Router();
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

router.post(
  '/register',
  ah(async (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const password = String(req.body.password || '');

    if (name.length < 3) return res.status(400).json({ error: 'نام و نام خانوادگی را کامل وارد کنید.' });
    if (!emailRe.test(email)) return res.status(400).json({ error: 'ایمیل وارد شده معتبر نیست.' });
    if (password.length < 8) return res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' });
    if (!/^[0-9\u06F0-\u06F9]{10,11}$/.test(phone)) return res.status(400).json({ error: 'شماره موبایل معتبر نیست.' });

    const dup = await q('select 1 from users where email = $1', [email]);
    if (dup.rowCount) return res.status(409).json({ error: 'این ایمیل قبلاً ثبت شده است. وارد شوید.' });

    const { rows } = await q(
      'insert into users (name, email, phone, password_hash) values ($1,$2,$3,$4) returning *',
      [name, email, phone, await hashPassword(password)]
    );
    const user = rows[0];
    res.json({ token: signToken({ uid: user.id }), user: publicUser(user) });
  })
);

router.post(
  '/login',
  ah(async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const { rows } = await q('select * from users where email = $1', [email]);
    const user = rows[0];
    if (!user || !(await checkPassword(password, user.password_hash))) {
      return res.status(401).json({ error: 'ایمیل یا رمز عبور نادرست است.' });
    }
    res.json({ token: signToken({ uid: user.id }), user: publicUser(user) });
  })
);

router.get(
  '/me',
  requireAuth,
  ah(async (req, res) => {
    res.json({ user: publicUser(req.user) });
  })
);

router.post(
  '/forgot-password',
  ah(async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!emailRe.test(email)) return res.status(400).json({ error: 'ایمیل وارد شده معتبر نیست.' });
    res.json({
      message:
        'اگر این ایمیل در سیستم ثبت شده باشد، راهنمای بازیابی رمز برای شما ارسال می‌شود. سرویس ایمیل هنوز به پنل متصل نشده است.',
    });
  })
);

export default router;
