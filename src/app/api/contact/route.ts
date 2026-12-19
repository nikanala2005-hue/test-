import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'نام و نام خانوادگی را کامل وارد کنید.').max(80, 'نام وارد شده بیش از حد طولانی است.'),
  email: z.string().trim().email('ایمیل وارد شده معتبر نیست.'),
  subject: z.string().trim().max(120, 'موضوع پیام نباید بیش از ۱۲۰ کاراکتر باشد.').optional(),
  message: z
    .string()
    .trim()
    .min(10, 'متن پیام باید حداقل ۱۰ کاراکتر باشد.')
    .max(2000, 'متن پیام نباید بیش از ۲۰۰۰ کاراکتر باشد.'),
});

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'داده‌های ارسالی معتبر نیست.' }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(payload);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { ok: false, error: firstIssue?.message || 'اطلاعات وارد شده معتبر نیست.' },
      { status: 400 }
    );
  }

  const { name, email, subject, message } = parsed.data;

  try {
    await prisma.contactMessage.create({
      data: {
        name,
        email,
        subject: subject && subject.length > 0 ? subject : null,
        message,
      },
    });

    return NextResponse.json({
      ok: true,
      message: 'پیام شما ثبت شد. همکاران ما در اولین فرصت پاسخ می‌دهند.',
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'ثبت پیام ناموفق بود. لطفاً دوباره تلاش کنید.' },
      { status: 500 }
    );
  }
}
