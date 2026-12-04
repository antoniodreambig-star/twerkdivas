import { redirect } from 'next/navigation';
import AuthForm from '@/components/AuthForm';
import { currentUser } from '@/lib/auth';
import { safePath } from '@/lib/sso';
import { homeFor } from '@/lib/roles';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sign in · Cakes and Core' };
export default async function Login({ searchParams }) {
  const next = safePath(searchParams?.next);
  const u = await currentUser().catch(() => null); if (u) redirect(next || homeFor(u));
  return <AuthForm mode="login" next={next} />;
}
