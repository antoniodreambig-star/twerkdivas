// "I want to teach": a student asks, an admin approves.
import * as db from './db';
import { isTitle, titleOf } from './names';
import { sendEmail, layout, button, esc, appUrl } from './email';
import { settings } from './data';

export async function tellOwner(req, u) {
  const to = (await settings()).contactEmail || process.env.ADMIN_EMAIL; if (!to) return;
  await sendEmail({ to, subject: `New instructor request: ${u.name.replace(/[\r\n]/g, ' ')}`, html: layout('Someone wants to teach', `<p><b>${esc(u.name)}</b> (${esc(u.email)}${u.city ? `, ${esc(u.city)}` : ''}) asked to become a Cakes and Core ${isTitle(u.title) ? titleOf(u) : 'instructor'}.</p>${button(`${appUrl(req)}/admin`, 'Review the request')}`) });
}
export async function tellApplicant(req, u, approved) {
  await sendEmail({ to: u.email, subject: approved ? `You are approved: welcome, ${isTitle(u.title) ? titleOf(u) : 'instructor'}` : 'Your Cakes and Core instructor request', html: approved
    ? layout('You are approved', `<p>Welcome to the team${isTitle(u.title) ? `, ${titleOf(u)}` : ''}. Sign in to start your instructor membership and training.</p>${button(`${appUrl(req)}/login`, 'Sign in')}`)
    : layout('About your request', `<p>We are not adding you as an instructor right now. Your account still works for classes and The Cake Vault. Reply or contact us with any questions.</p>`) });
}
// Records the request on a student account. The agreement is accepted when they ask.
export async function apply(req, u, version) {
  const now = new Date().toISOString();
  const next = { ...u, apply: { status: 'pending', at: now }, agreedAt: now, agreedVersion: version };
  await db.put('users', u.id, next); await tellOwner(req, next).catch(() => {}); return next;
}
