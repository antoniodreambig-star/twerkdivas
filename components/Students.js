'use client';
import { useState } from 'react';
import { Modal, useAct, day } from './ui';
import { VAULT_MEMBER, titleOf, isTitle } from '@/lib/names';

// Admin: people who asked to teach (approve or decline) and every student account.
export default function Students({ d, load }) {
  const { note, act } = useAct(load); const [pw, setPw] = useState(null); const [q, setQ] = useState('');
  const waiting = d.students.filter((s) => s.apply?.status === 'pending');
  const list = d.students.filter((s) => !q || `${s.name} ${s.email}`.toLowerCase().includes(q.toLowerCase()));
  return (<><h1>Students</h1>{note}
    <h2>Waiting to teach ({waiting.length})</h2>
    {waiting.length === 0 ? <p className="mute">No requests right now.</p> : <div style={{ display: 'grid', gap: 10 }}>{waiting.map((s) => <div className="card" key={s.id}>
      <b>{s.name}</b><div className="small mute">{s.email}{s.city ? ` · ${s.city}` : ''} · asked {day(s.apply.at)}{isTitle(s.title) ? ` · wants to be a ${titleOf(s)}` : ''}{s.vault ? ` · ${VAULT_MEMBER}` : ''}</div>
      <div className="row" style={{ marginTop: 10 }}><button className="btn sm volt" onClick={() => confirm(`Approve ${s.name} as ${isTitle(s.title) ? `a ${titleOf(s)}` : 'an instructor'}?`) && act('member.application', { id: s.id, decision: 'approve' }, `${s.name} is now an instructor`)}>Approve</button><button className="btn sm" onClick={() => confirm(`Decline ${s.name}'s request?`) && act('member.application', { id: s.id, decision: 'decline' }, 'Request declined')}>Decline</button></div></div>)}</div>}
    <h2>All students ({d.students.length})</h2>
    <input placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 340 }} />
    <div className="card" style={{ overflow: 'auto', marginTop: 10 }}><table><thead><tr><th>Name</th><th>Status</th><th>Joined</th><th /></tr></thead><tbody>
      {list.map((s) => <tr key={s.id}><td><b>{s.name}</b><div className="small mute">{s.email}</div></td>
        <td>{s.suspended ? <span className="tag">Suspended</span> : s.apply?.status === 'pending' ? <span className="tag pink">Asked to teach</span> : s.apply?.status === 'declined' ? <span className="tag">Declined</span> : s.vault ? <span className="tag pink">{VAULT_MEMBER}</span> : <span className="tag">Student</span>}</td>
        <td>{day(s.createdAt)}</td>
        <td><div className="row"><button className="btn sm" onClick={() => confirm(`Make ${s.name} an instructor?`) && act('member.update', { id: s.id, role: 'member' }, `${s.name} is now an instructor`)}>Make instructor</button><button className="btn sm" onClick={() => act('member.update', { id: s.id, suspended: !s.suspended })}>{s.suspended ? 'Restore' : 'Suspend'}</button><button className="btn sm" onClick={() => setPw({ id: s.id, name: s.name, password: '' })}>Set password</button></div></td></tr>)}
      {list.length === 0 && <tr><td colSpan={4} className="mute">No students yet.</td></tr>}
    </tbody></table></div>
    {pw && <Modal title={`New password for ${pw.name}`} onClose={() => setPw(null)}><p className="mute small">Share this with them privately.</p><input type="text" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} placeholder="8+ characters" />{note}<button className="btn primary" style={{ marginTop: 12 }} onClick={async () => { if (await act('member.update', { id: pw.id, password: pw.password }, 'Password updated')) setPw(null); }}>Save password</button></Modal>}</>);
}
