export const dynamic = 'force-dynamic';
// Things anyone signed in can do with their own account, student or instructor.
import crypto from 'crypto';
import { NextResponse } from 'next/server';
import * as db from '@/lib/db';
import { currentUser, hashPassword, checkPassword, sessionValue, COOKIE, cookieOpts } from '@/lib/auth';
import { str, AGREEMENT_VERSION } from '@/lib/rules';
import { sendEmail, emailOn, layout, button, appUrl } from '@/lib/email';
import { apply } from '@/lib/applications';
import { isTitle, CHOOSE_TITLE } from '@/lib/names';
import { isStudent, isInstructor } from '@/lib/roles';
const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });
const hits = new Map();
const limited = (key, max) => { const now = Date.now(); const h = (hits.get(key) || []).filter((t) => now - t < 36e5); if (h.length >= max) return true; hits.set(key, [...h, now]); return false; };

export async function POST(req) {
  const u = await currentUser(); if (!u) return bad('Sign in first', 401);
  const b = await req.json().catch(() => ({}));
  try {
    if (b.op === 'name') { const n = str(b.name, 80); if (!n) return bad('Add your name'); await db.put('users', u.id, { ...u, name: n }); return NextResponse.json({ ok: true }); }
    if (b.op === 'title') {
      if (!isInstructor(u) || !isTitle(b.title)) return bad(CHOOSE_TITLE);
      await db.put('users', u.id, { ...u, title: b.title }); return NextResponse.json({ ok: true });
    }
    if (b.op === 'password') {
      if (limited(`pw:${u.id}`, 8)) return bad('Too many tries. Wait an hour.', 429);
      if (!checkPassword(String(b.current || ''), u.hash)) return bad('Your current password is not right');
      if (String(b.password || '').length < 8) return bad('Use at least 8 characters');
      await db.put('users', u.id, { ...u, hash: hashPassword(String(b.password)), sessionsAfter: Date.now() });
      const res = NextResponse.json({ ok: true }); res.cookies.set(COOKIE, sessionValue(u.id), cookieOpts); return res; // this device stays signed in
    }
    if (b.op === 'teach') {
      if (!isStudent(u)) return bad('You are already an instructor');
      if (u.apply?.status === 'pending') return bad('Your request is already waiting');
      if (!isTitle(b.title)) return bad(CHOOSE_TITLE);
      if (!b.agree) return bad('Please accept the instructor agreement');
      if (limited(`teach:${u.id}`, 3)) return bad('Please wait before asking again', 429);
      await apply(req, { ...u, title: b.title, city: str(b.city, 60) || u.city || '' }, AGREEMENT_VERSION); return NextResponse.json({ ok: true });
    }
    if (b.op === 'verify') {
      if (!emailOn()) return bad('Email is not switched on yet. Contact Cakes and Core and we will help.', 503);
      if (limited(`verify:${u.id}`, 3)) return bad('We already sent that. Check your inbox and spam folder.', 429);
      const token = crypto.randomBytes(32).toString('hex'); const id = crypto.createHash('sha256').update(token).digest('hex');
      await db.put('verifies', id, { id, userId: u.id, email: u.email, exp: Date.now() + 864e5 });
      await sendEmail({ to: u.email, subject: 'Confirm your Cakes and Core email', html: layout('Confirm your email', `<p>Tap below to show your past tickets on your account. The link works for one day.</p>${button(`${appUrl(req)}/api/account/verify?token=${token}`, 'Confirm my email')}<p style="font-size:12px;color:#6E5A66">Did not create a Cakes and Core account? Ignore this email and do not tap the button.</p>`) });
      return NextResponse.json({ ok: true });
    }
    return bad('Unknown action');
  } catch (e) { return bad(e.message); }
}
