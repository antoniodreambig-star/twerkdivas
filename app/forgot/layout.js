import SiteChrome from '@/components/SiteChrome';
export const dynamic = 'force-dynamic';
export default function Layout({ children }) { return <SiteChrome><main className="authpage">{children}</main></SiteChrome>; }
