export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { COOKIE, currentUser } from '@/lib/auth';
import { afterSignOut, readToken, siteUrl } from '@/lib/sso';
const clear = (r) => { r.cookies.set(COOKIE, '', { path: '/', maxAge: 0 }); return r; };
export async function POST() { const u = await currentUser(); return clear(NextResponse.json({ ok: true, go: u ? afterSignOut(u.id) : '/' })); }
// Signing out on the website sends the browser here with a signed note naming the account to sign out.
export async function GET(req) {
  const t = readToken('signout-app', new URL(req.url).searchParams.get('t'));
  const res = NextResponse.redirect(`${siteUrl()}/`);
  if (!t) return res;
  const u = await currentUser(); return u && u.id === t.uid ? clear(res) : res;
}
