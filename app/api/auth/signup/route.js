export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import * as db from '@/lib/db';
import { hashPassword, sessionValue, COOKIE, cookieOpts, ensureAdmin } from '@/lib/auth';
import { isEmail, str, AGREEMENT_VERSION } from '@/lib/rules';
import { appUrl } from '@/lib/email';
import { afterAuth, safePath } from '@/lib/sso';
import { apply } from '@/lib/applications';
import { isTitle, CHOOSE_TITLE } from '@/lib/names';
const hits = new Map();
// Every new account is a student. Choosing "instructor" also files a request for the owner to approve.
export async function POST(req) {
  try {
    const ip = (req.headers.get('x-forwarded-for') || 'x').split(',')[0]; const now = Date.now();
    const h = (hits.get(ip) || []).filter((t) => now - t < 36e5); if (h.length >= 8) return NextResponse.json({ error: 'Too many sign-ups from here. Try again later.' }, { status: 429 }); hits.set(ip, [...h, now]);
    await ensureAdmin();
    const b = await req.json(); const email = str(b.email, 120).toLowerCase(), name = str(b.name, 80), pw = String(b.password || '');
    const teaching = b.type === 'instructor';
    if (!name) throw new Error('Add your name'); if (!isEmail(email)) throw new Error('Enter a valid email');
    if (pw.length < 8) throw new Error('Use a password of at least 8 characters');
    if (!b.agree) throw new Error(teaching ? 'Please accept the instructor agreement' : 'Please accept the terms');
    if (teaching && !isTitle(b.title)) throw new Error(CHOOSE_TITLE);
    if ((await db.list('users')).some((u) => u.email === email)) throw new Error('That email already has an account. Sign in instead.');
    const id = `u-${db.uid()}`;
    const user = await db.put('users', id, { id, email, name, role: 'student', hash: hashPassword(pw), city: str(b.city, 60), createdAt: new Date().toISOString(), termsAt: new Date().toISOString() });
    if (teaching) await apply(req, { ...user, title: b.title }, AGREEMENT_VERSION);
    const res = NextResponse.json({ ok: true, go: afterAuth(appUrl(req), safePath(b.next) || (teaching ? '/account#teach' : '/account')) });
    res.cookies.set(COOKIE, sessionValue(id), cookieOpts); return res;
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 400 }); }
}
