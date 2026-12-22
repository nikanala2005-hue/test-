import express from 'express';
import { q } from '../db.js';
import { ah } from '../serialize.js';

const router = express.Router();
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

router.post(
  '/',
  ah(async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!emailRe.test(email)) return res.status(400).json({ error: 'ایمیل وارد شده معتبر نیست.' });
    const exists = await q('select 1 from newsletter_subscribers where email = $1', [email]);
    if (exists.rowCount) return res.status(409).json({ error: 'این ایمیل قبلاً در خبرنامه ثبت شده است.' });
    await q('insert into newsletter_subscribers (email) values ($1)', [email]);
    res.json({ message: 'عضویت شما در خبرنامه ثبت شد. خوش آمدید!' });
  })
);

export default router;
