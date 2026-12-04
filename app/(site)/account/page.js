import { redirect } from 'next/navigation';
import Link from 'next/link';
import { currentUser, hasAccess } from '@/lib/auth';
import { settings } from '@/lib/data';
import { siteUrl, ssoOn } from '@/lib/sso';
import { isInstructor, isAdmin } from '@/lib/roles';
import { emailOn } from '@/lib/email';
import { siteChrome } from '@/lib/chrome';
import { VAULT, VAULT_MEMBER, isTitle, titleOf } from '@/lib/names';
import MyBookings from '@/components/MyBookings';
import { TeachForm, PickTitle, ConfirmEmail, AccountForms, SignOutButton } from '@/components/AccountForms';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'My account · Cakes and Core', robots: { index: false } };

export default async function Page({ searchParams: q }) {
  const u = await currentUser(); if (!u) redirect('/login?next=/account');
  const s = await settings(); const site = siteUrl(); const teacher = isInstructor(u);
  // The website's member area. With one account on, the link signs them in there on the way.
  const onSite = (path) => (ssoOn() ? `${site}/?cc_signin=1&to=${encodeURIComponent(`${site}${path}`)}` : `${site}${path}`);
  const babe = !teacher && !!u.vault;
  const { price } = await siteChrome();
  const videos = onSite(teacher || babe ? '/members/' : '/membership/');
  return (<>
    <h1 className="pubh">Hi, {u.name.split(' ')[0]}</h1>
    <p className="row" style={{ gap: 8 }}><span className="tag pink">{isAdmin(u) ? 'Admin' : teacher ? titleOf(u) : babe ? VAULT_MEMBER : 'Student'}</span><span className="small mute">{u.email}</span></p>
    {q.verified === 'yes' && <div className="ok">Thanks, your email is confirmed.</div>}
    {q.verified === 'no' && <div className="err">That link has expired or belongs to another account. Ask for a new one below.</div>}

    <div className="tiles">
      {teacher && <a className="tile t1" href={hasAccess(u) ? '/app' : '/join'}><b>Instructor tools</b><span>{hasAccess(u) ? 'Your classes, training, certifications and earnings' : 'Start your instructor membership'}</span></a>}
      {isAdmin(u) && <a className="tile t3" href="/admin"><b>Admin</b><span>Instructors, students, studios and settings</span></a>}
      <a className="tile t2" href="/classes"><b>Book a class</b><span>See the schedule and get tickets</span></a>
      <a className={`tile ${teacher ? 't3' : 't1'}`} href={videos}><b>{VAULT}</b><span>{teacher ? 'Training videos, included with your instructor membership' : babe ? 'Open your training videos and photos' : `Training videos and photos. Become a ${VAULT_MEMBER}${price ? ` for ${price} a month` : ''}`}</span></a>
    </div>

    {teacher && !isAdmin(u) && !isTitle(u.title) && <PickTitle />}

    <h2 className="dayh">My bookings</h2>
    {!u.emailVerifiedAt && <ConfirmEmail email={u.email} on={emailOn()} />}
    <MyBookings userId={u.id} email={u.emailVerifiedAt ? u.email : ''} />

    {!teacher && <section id="teach"><h2 className="dayh">Teach Cakes and Core</h2>
      {u.apply?.status === 'pending' ? <div className="card"><b>Your request is waiting for approval.</b><p className="mute small" style={{ marginBottom: 0 }}>We will email you. You can keep booking classes in the meantime.</p></div>
        : <TeachForm agreement={s.agreement} city={u.city || ''} declined={u.apply?.status === 'declined'} />}</section>}

    <h2 className="dayh">Account</h2>
    <AccountForms name={u.name} />
    <p style={{ marginTop: 18 }}><SignOutButton /> <Link className="small" href="/contact">Need help?</Link></p>
  </>);
}
