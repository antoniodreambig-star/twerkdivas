'use client';
import { useState } from 'react';
import Link from 'next/link';
import TitlePick from './TitlePick';
export default function AuthForm({ mode, agreement, next = '', type = 'student' }) {
  const signup = mode === 'signup'; const [f, setF] = useState({ name: '', email: '', password: '', city: '', agree: false, type, title: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const teaching = f.type === 'instructor';
  const q = next ? `?next=${encodeURIComponent(next)}` : '';
  async function go(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    const r = await fetch(`/api/auth/${mode}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...f, next }) }); const j = await r.json().catch(() => ({}));
    if (!r.ok) { setErr(j.error || 'Something went wrong'); setBusy(false); return; }
    window.location.href = j.go || '/account';
  }
  return (<div className="wrap"><div className="authbox card pop">
    <h1 style={{ fontSize: 26, textAlign: 'center', marginBottom: 6 }}>{signup ? 'Create your account' : 'Welcome back'}</h1>
    <p className="small mute" style={{ textAlign: 'center', marginTop: 0 }}>One account for class tickets, The Cake Vault and teaching.</p>
    <form onSubmit={go}>
      {signup && <>
        <fieldset className="typepick"><legend>I am joining as</legend>
          {[['student', 'Student', 'Book classes. Join The Cake Vault to become a Vault Babe'], ['instructor', 'Instructor', 'Ask to be a Cupcake or Cake Daddy. We approve each request']].map(([v, l, d]) =>
            <label key={v} className={f.type === v ? 'on' : undefined}><input type="radio" name="type" value={v} checked={f.type === v} onChange={set('type')} /><span><b>{l}</b><small>{d}</small></span></label>)}
        </fieldset>
        <label>Full name</label><input value={f.name} onChange={set('name')} required autoComplete="name" /></>}
      <label>Email</label><input type="email" value={f.email} onChange={set('email')} required autoComplete="email" />
      <label>Password{signup && ' (8+ characters)'}</label><input type="password" value={f.password} onChange={set('password')} required minLength={signup ? 8 : 1} autoComplete={signup ? 'new-password' : 'current-password'} />
      {signup && teaching && <><TitlePick value={f.title} onChange={(title) => setF({ ...f, title })} /><label>City</label><input value={f.city} onChange={set('city')} placeholder="Killeen, Denver, Austin..." />
        <label>Instructor agreement</label><div className="small mute agreebox">{agreement}</div></>}
      {signup && <label className="agreeline"><input type="checkbox" checked={f.agree} onChange={set('agree')} required /> <span>{teaching ? 'I have read and accept the instructor agreement and the ' : 'I accept the '}<a href="/terms" target="_blank">terms</a> and <a href="/privacy" target="_blank">privacy policy</a></span></label>}
      {err && <div className="err">{err}</div>}
      <button className="btn primary" style={{ width: '100%', marginTop: 16 }} disabled={busy}>{busy ? 'One moment...' : signup ? (teaching ? 'Create account and ask to teach' : 'Create my account') : 'Sign in'}</button>
    </form>
    <p className="small mute" style={{ textAlign: 'center', marginTop: 14 }}>{signup ? <>Already have an account? <Link href={`/login${q}`}>Sign in</Link></> : <>New here? <Link href={`/signup${q}`}>Create an account</Link> · <Link href="/forgot">Forgot password?</Link></>}</p>
  </div></div>);
}
