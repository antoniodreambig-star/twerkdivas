import { magicOk } from '@/lib/magic';
import BookingsForm from '@/components/BookingsForm';
import MyBookings from '@/components/MyBookings';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'My bookings · Cakes and Core', robots: { index: false } };
export default async function Page({ searchParams: q }) {
  const email = String(q.e || '').toLowerCase(); const signed = q.e && q.t;
  if (!signed || !magicOk(email, q.x, q.t)) return (<><h1 className="pubh">My bookings</h1><p className="mute">Enter the email you used at checkout. We will send you a private link to see your tickets and class pack balance. No password needed.</p><p className="small mute">Have an account? <a href="/account">See them on your account page</a>.</p><BookingsForm expired={!!signed} /></>);
  return (<><h1 className="pubh">My bookings</h1><p className="mute small">Signed in as {email} for the next couple of hours.</p><MyBookings email={email} /></>);
}
