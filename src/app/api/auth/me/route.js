import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { currentUser } from '@/lib/auth';

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ user: null });
  return NextResponse.json({ user: { ...user, balance: 0 } });
}
