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
// Links typed into the website menu as "/calendar" mean the website, not this app. "#" is a heading
// that only opens its drop-down.
export function menuUrl(u, site) {
  const v = String(u || '').trim();
  if (v.startsWith('#')) return '#';
  if (!v) return '';
  try { const x = new URL(v, `${site}/`); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; }
}
const clean = (list, site, depth = 0) => (Array.isArray(list) ? list : []).slice(0, 12)
  .map((i) => i && i.title && { title: String(i.title).slice(0, 60), url: menuUrl(i.url, site), children: depth ? [] : clean(i.children, site, 1) })
  .filter((i) => i && i.url);

export async function siteChrome() {
  const site = siteUrl();
  try {
    const r = await fetch(`${site}/wp-json/cakesandcore/v1/chrome`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(2500) });
    if (r.ok) { const j = await r.json(); const menu = clean(j.menu, site); if (menu.length) return { menu, join: j.join ? menuUrl(j.join, site) : '', price: String(j.price || '').slice(0, 12) }; }
  } catch { /* use the copy below */ }
  return { menu: fallback(site).menu, join: '', price: '' };
}
