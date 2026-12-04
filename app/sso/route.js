export const dynamic = 'force-dynamic';
// The website sends people here to find out who they are. Signed out: sign in first, then come back.
import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth';
import { appUrl } from '@/lib/email';
import { ssoOn, siteUrl, signToken } from '@/lib/sso';
import { typeOf, instructorActive } from '@/lib/roles';

export async function GET(req) {
  const q = new URL(req.url).searchParams; const state = q.get('state') || ''; const origin = appUrl(req);
  if (!ssoOn() || !/^[A-Za-z0-9]{16,64}$/.test(state)) return NextResponse.redirect(`${siteUrl()}/`);
  const u = await currentUser();
  if (!u) {
    const page = q.get('new') ? '/signup' : '/login';
    return NextResponse.redirect(`${origin}${page}?next=${encodeURIComponent(`/sso?state=${state}`)}`);
  }
  const token = signToken('signin', { state, uid: u.id, email: u.email, name: u.name, type: typeOf(u), videos: instructorActive(u), verified: !!u.emailVerifiedAt });
  const res = NextResponse.redirect(`${siteUrl()}/?cc_sso=${encodeURIComponent(token)}`);
  res.headers.set('cache-control', 'no-store'); res.headers.set('referrer-policy', 'no-referrer');
  return res;
}
