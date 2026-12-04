import SiteNav from './SiteNav';
import { siteChrome } from '@/lib/chrome';
import { siteUrl } from '@/lib/sso';
import { currentUser } from '@/lib/auth';

// Header and footer shared by every public app page. Keep the footer in step with footer.php in the website theme.
export default async function SiteChrome({ children }) {
  const [{ menu, join }, u] = await Promise.all([siteChrome(), currentUser().catch(() => null)]);
  const site = siteUrl();
  return (<>
    <SiteNav home={`${site}/`} menu={menu} account={u ? { href: '/account', label: 'My account' } : join ? { href: join, label: 'Become a member', login: '/login' } : { href: '/login', label: 'Join or log in' }} />
    {children}
    <footer className="sitefoot">
      <nav aria-label="Footer"><a href="/packs">Class packs</a><a href="/bookings">My bookings</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/refunds">Refunds</a><a href={`${site}/contact/`}>Contact</a></nav>
      <p>© {Math.max(2027, new Date().getFullYear())} Cakes and Core</p>
    </footer>
  </>);
}
