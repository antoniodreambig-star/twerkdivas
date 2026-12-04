// The header menu is edited in the website's admin (Appearance > Menus). The app reads it from there
// so both sites always show the same one (and the same header buttons), and falls back to this copy if the website cannot be reached.
import { siteUrl } from './sso';

const fallback = (site) => ({
  menu: [
    { title: 'Home', url: `${site}/`, children: [{ title: 'Killeen', url: `${site}/killeen/` }, { title: 'Denver', url: `${site}/denver/` }, { title: 'Austin', url: `${site}/austin/` }] },
    { title: 'Our Classes', url: `${site}/first-class/`, children: [{ title: 'Sign-up', url: '/classes' }, { title: 'Pop-up Events', url: '/popups' }, { title: 'Partner Studios', url: '/studios' }, { title: 'Instructors', url: `${site}/instructors/` }, { title: 'Classes', url: `${site}/classes/` }] },
    { title: 'Calendar', url: `${site}/calendar/`, children: [] },
    { title: 'Training', url: `${site}/training/`, children: [] },
    { title: 'Gallery', url: `${site}/gallery/`, children: [] },
    { title: 'Contact', url: `${site}/contact/`, children: [] },
  ],
});
const okUrl = (u) => /^(https?:\/\/|\/(?!\/))/i.test(String(u || ''));
const clean = (list, depth = 0) => (Array.isArray(list) ? list : []).slice(0, 12).filter((i) => i && i.title && okUrl(i.url)).map((i) => ({ title: String(i.title).slice(0, 60), url: String(i.url), children: depth ? [] : clean(i.children, 1) }));

export async function siteChrome() {
  const site = siteUrl();
  try {
    const r = await fetch(`${site}/wp-json/cakesandcore/v1/chrome`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(2500) });
    if (r.ok) { const j = await r.json(); const menu = clean(j.menu); if (menu.length) return { menu, join: okUrl(j.join) ? String(j.join) : '' }; }
  } catch { /* use the copy below */ }
  return { menu: fallback(site).menu, join: '' };
}
