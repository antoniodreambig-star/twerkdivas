export const dynamic = 'force-dynamic';
// The link only counts when it is opened by someone signed in to that same account, so an account made
// with another person's email cannot be confirmed just by them clicking.
import crypto from 'crypto';
import { NextResponse } from 'next/server';
import * as db from '@/lib/db';
import { currentUser } from '@/lib/auth';
import { appUrl } from '@/lib/email';
export async function GET(req) {
  const token = new URL(req.url).searchParams.get('token') || ''; const origin = appUrl(req);
  const u = await currentUser();
  if (!u) return NextResponse.redirect(`${origin}/login?next=${encodeURIComponent(`/api/account/verify?token=${encodeURIComponent(token)}`)}`);
  const id = crypto.createHash('sha256').update(token).digest('hex'); const v = await db.get('verifies', id);
  if (!v || v.exp < Date.now() || v.userId !== u.id || v.email !== u.email) return NextResponse.redirect(`${origin}/account?verified=no`);
  await db.put('users', u.id, { ...u, emailVerifiedAt: new Date().toISOString() }); await db.del('verifies', id);
  return NextResponse.redirect(`${origin}/account?verified=yes`);
}
