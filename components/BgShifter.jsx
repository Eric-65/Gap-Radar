'use client';
import { useEffect } from 'react';

/** Watches [data-bg] elements and shifts the page background as each reaches mid-screen. */
export default function BgShifter({ fallback = 'var(--cg-yellow)' }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return;
    const root = document.documentElement;
    const els = [...document.querySelectorAll('[data-bg]')];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && root.style.setProperty('--page-bg', e.target.dataset.bg)),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => { io.disconnect(); root.style.setProperty('--page-bg', fallback); };
  }, [fallback]);
  return null;
}
