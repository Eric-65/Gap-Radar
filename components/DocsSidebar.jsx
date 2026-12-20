'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function DocsSidebar({ nav }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current = nav.flatMap((g) => g.items).find((p) => p.href === path);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', esc);
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <div className="docs-bar">
        <button className="docs-bar__btn mono" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="docs-nav">
          <span aria-hidden>≡</span> Docs
        </button>
        <span className="docs-bar__title">{current?.title}</span>
      </div>
      {open && <button className="docs-scrim" aria-label="Close docs menu" onClick={() => setOpen(false)} />}
      <aside id="docs-nav" className={`docs-nav ${open ? 'is-open' : ''}`} aria-label="Docs">
        <div className="docs-nav__head">
          <Link href="/docs" className="docs-nav__brand">Gap Radar <em>Docs</em></Link>
          <button className="docs-nav__close mono" onClick={() => setOpen(false)} aria-label="Close docs menu">✕</button>
        </div>
        {nav.map((g, i) => (
          <div className="docs-nav__group" key={g.title || i}>
            {g.title && <p className="docs-nav__title">{g.title}</p>}
            <ul>
              {g.items.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className={p.href === path ? 'is-active' : ''} aria-current={p.href === path ? 'page' : undefined}>
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </aside>
    </>
  );
}
