import SiteChrome from '@/components/SiteChrome';
export const metadata = { title: 'Cakes and Core Classes', description: 'Find and book Cakes and Core classes with certified instructors.' };
export default function SiteLayout({ children }) {
  return <SiteChrome><main className="wrap pub">{children}</main></SiteChrome>;
}
