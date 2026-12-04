'use client';
// Signs out of the app and, with one account on, the website too.
export async function signOut() {
  const r = await fetch('/api/auth/logout', { method: 'POST' }); const j = await r.json().catch(() => ({}));
  window.location.href = j.go || '/';
}
