'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const LINKS = [
  ['/', 'Home', '00'],
  ['/board', 'Live Board', '01'],
  ['/scorecard', 'Monday Call', '02'],
  ['/stock/tesla', 'Stock Page', '03'],
  ['/docs-map', 'Docs Map', '04'],
  ['/docs', 'Docs', '05'],
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  return (
    <>
      <header className={`nav mono ${scrolled ? 'nav--scrolled' : ''}`}>
        <button className="nav__menu mono" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="menu">
          Menu <span className="bars" aria-hidden>≡</span>
        </button>
        <Link href="/" className="wordmark" aria-label="Gap Radar home"><span>GAP RADAR</span></Link>
        <Link href="/board" className="nav__launch mono">Launch app</Link>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            className="overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: 'circle(0% at 24px 32px)' }}
            animate={{ clipPath: 'circle(150% at 24px 32px)' }}
            exit={{ clipPath: 'circle(0% at 24px 32px)' }}
            transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="overlay__top mono">
              <button className="nav__menu mono" onClick={() => setOpen(false)} autoFocus>Close ✕</button>
              <span className="wordmark"><span>GAP RADAR</span></span>
            </div>
            <ul className="overlay__links">
              {LINKS.map(([href, label, n], i) => (
                <motion.li key={href} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.06 }}>
                  <Link href={href} onClick={() => setOpen(false)}><small>{n}</small>{label}</Link>
                </motion.li>
              ))}
            </ul>
            <div className="overlay__foot mono">
              <span>Weekend fair value for tokenized stocks</span>
              <a href="https://www.coingecko.com/en/api" target="_blank" rel="noopener noreferrer">CoinGecko API ↗</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
