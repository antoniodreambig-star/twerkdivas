'use client';
import { useState } from 'react';
import { signOut } from './signOut';
import TitlePick from './TitlePick';

const post = async (body) => { const r = await fetch('/api/account', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); const j = await r.json().catch(() => ({})); return r.ok ? {} : { error: j.error || 'Something went wrong' }; };

export function TeachForm({ agreement, city: start, declined }) {
  const [city, setCity] = useState(start); const [title, setTitle] = useState(''); const [agree, setAgree] = useState(false); const [err, setErr] = useState('');
  async function go(e) { e.preventDefault(); const r = await post({ op: 'teach', city, agree, title }); if (r.error) setErr(r.error); else window.location.reload(); }
  return (<form className="card" style={{ maxWidth: 560 }} onSubmit={go}>
    <p style={{ marginTop: 0 }}>{declined ? 'Your last request was not approved. You are welcome to ask again.' : 'Want to teach our routines? Ask here. We approve each instructor, then you start the instructor membership.'}</p>
    <TitlePick value={title} onChange={setTitle} />
    <label>City</label><input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Killeen, Denver, Austin..." />
    <label>Instructor agreement</label><div className="small mute agreebox">{agreement}</div>
    <label className="agreeline"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} required /> <span>I have read and accept the instructor agreement</span></label>
    {err && <div className="err">{err}</div>}<button className="btn primary" style={{ marginTop: 14 }}>Ask to teach</button></form>);
}

// Instructors who joined before titles existed pick one here.
export function PickTitle() {
  const [title, setTitle] = useState(''); const [err, setErr] = useState('');
  async function go(e) { e.preventDefault(); const r = await post({ op: 'title', title }); if (r.error) setErr(r.error); else window.location.reload(); }
  return (<form className="card" style={{ maxWidth: 560, marginBottom: 12 }} onSubmit={go}><TitlePick value={title} onChange={setTitle} legend="One thing to finish: are you female or male?" />
    {err && <div className="err">{err}</div>}<button className="btn primary" style={{ marginTop: 12 }}>Save</button></form>);
}

export function ConfirmEmail({ email, on }) {
  const [st, setSt] = useState(null);
  return (<div className="card" style={{ marginBottom: 12 }}><p style={{ marginTop: 0 }}>To show tickets you bought before signing in, confirm that <b>{email}</b> is yours.</p>
    {st?.error && <div className="err">{st.error}</div>}
    {st && !st.error ? <div className="ok">Check your inbox for the link.</div> : on ? <button className="btn sm" onClick={async () => setSt(await post({ op: 'verify' }))}>Email me the link</button> : <p className="small mute" style={{ marginBottom: 0 }}>Email is not switched on yet. Contact us if you cannot find a ticket.</p>}</div>);
}

export function AccountForms({ name: start }) {
  const [name, setName] = useState(start); const [pw, setPw] = useState({ current: '', password: '' }); const [msg, setMsg] = useState({});
  const run = (key, body, done) => async (e) => { e.preventDefault(); const r = await post(body()); setMsg({ [key]: r.error ? r : { ok: done } }); if (!r.error && key === 'pw') setPw({ current: '', password: '' }); };
  const note = (k) => msg[k] && <div className={msg[k].error ? 'err' : 'ok'}>{msg[k].error || msg[k].ok}</div>;
  return (<div className="grid">
    <form className="card" onSubmit={run('name', () => ({ op: 'name', name }), 'Saved')}><label style={{ marginTop: 0 }}>Your name</label><input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />{note('name')}<button className="btn sm" style={{ marginTop: 12 }}>Save name</button></form>
    <form className="card" onSubmit={run('pw', () => ({ op: 'password', ...pw }), 'Password changed')}><label style={{ marginTop: 0 }}>Current password</label><input type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required autoComplete="current-password" /><label>New password (8+ characters)</label><input type="password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} required minLength={8} autoComplete="new-password" />{note('pw')}<button className="btn sm" style={{ marginTop: 12 }}>Change password</button></form>
  </div>);
}

export function SignOutButton() { return <button type="button" className="btn sm" onClick={signOut}>Sign out</button>; }
