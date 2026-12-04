import { redirect } from 'next/navigation';
import AuthForm from '@/components/AuthForm';
import { currentUser } from '@/lib/auth';
import { settings } from '@/lib/data';
import { safePath } from '@/lib/sso';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Create your account · Cakes and Core' };
export default async function Signup({ searchParams }) {
  const next = safePath(searchParams?.next);
  const u = await currentUser().catch(() => null); if (u) redirect(next || (searchParams?.type === 'instructor' ? '/account#teach' : '/account'));
  const s = await settings(); return <AuthForm mode="signup" agreement={s.agreement} next={next} type={searchParams?.type === 'instructor' ? 'instructor' : 'student'} />;
}
