import { redirect } from 'next/navigation';
import MemberApp from '@/components/MemberApp';
import { currentUser, hasAccess } from '@/lib/auth';
import { isInstructor } from '@/lib/roles';
export const dynamic = 'force-dynamic';
export default async function Page() { const u = await currentUser(); if (!u) redirect('/login'); if (!isInstructor(u)) redirect('/account'); if (!hasAccess(u)) redirect('/join'); return <MemberApp isAdmin={u.role === 'admin'} />; }
