export const dynamic = 'force-dynamic';
// Website server to app server: "is this person still an instructor in good standing, or paused?"
import { NextResponse } from 'next/server';
import * as db from '@/lib/db';
import { readToken, ssoOn, siteUrl } from '@/lib/sso';
import { typeOf, instructorActive } from '@/lib/roles';

export async function POST(req) {
  if (!ssoOn()) return NextResponse.json({ error: 'Shared sign-in is not switched on in the app' }, { status: 503 });
  const b = await req.json().catch(() => ({})); const t = readToken('status', b.token);
  if (!t) return NextResponse.json({ error: 'The secret does not match' }, { status: 401 });
  const u = t.uid ? await db.get('users', String(t.uid)) : null;
  if (!u) return NextResponse.json({ ok: true, exists: false, site: siteUrl() });
  // The website also says whether they hold a paid Cake Vault membership, so the app can call them a Vault Babe.
  if (typeof t.vault === 'boolean' && t.vault !== !!u.vault) await db.put('users', u.id, { ...u, vault: t.vault });
  return NextResponse.json({ ok: true, exists: true, site: siteUrl(), suspended: !!u.suspended, type: typeOf(u), videos: instructorActive(u) });
}
