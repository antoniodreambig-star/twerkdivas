'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

// The same header as cakesandcore.com: logo, menu with drop-downs, one account button.
export default function SiteNav({ home, menu, account }) {
  const [open, setOpen] = useState(false); const path = usePathname();
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  const current = (url) => (url.startsWith('/') && path === url ? 'page' : undefined);
  const btn = <>{account.login && <a className="sitelogin" href={account.login}>Log in</a>}<a className="sitebtn" href={account.href}>{account.label}</a></>;
  return (
    <header className="sitehead">
      <div className="sitebar">
        <a href={home} className="sitebrand"><img src="/logo-sm.png" alt="Cakes and Core Twerk Fitness" /></a>
        <nav id="sitemenu" className={'sitenav' + (open ? ' is-open' : '')} aria-label="Main">
          <ul>{menu.map((m) => (
            <li key={m.title + m.url} className={m.children.length ? 'has-sub' : undefined}>
              <a href={m.url} aria-current={current(m.url)}>{m.title}</a>
              {m.children.length > 0 && <ul className="sub">{m.children.map((c) => <li key={c.title + c.url}><a href={c.url} aria-current={current(c.url)}>{c.title}</a></li>)}</ul>}
            </li>))}</ul>
          <div className="sitenav-cta">{btn}</div>
        </nav>
        <div className="siteactions">{btn}</div>
        <button type="button" className="sitetoggle" aria-expanded={open} aria-controls="sitemenu" onClick={() => setOpen((o) => !o)}>Menu</button>
      </div>
    </header>
  );
}
