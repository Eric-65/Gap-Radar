'use client';
import { useEffect, useRef, useState } from 'react';

/** Animated number ticker. format: (n) => string */
export default function Ticker({ value, format = (n) => n.toFixed(0), duration = 900 }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (value == null || !Number.isFinite(value)) return setShown(value);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(value);
    const start = performance.now();
    const a = Number.isFinite(from.current) ? from.current : 0;
    let raf;
    const step = (t) => {
      const k = Math.min(1, (t - start) / duration);
      const e = 1 - Math.pow(1 - k, 3);
      setShown(a + (value - a) * e);
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <span className="num">{shown == null || !Number.isFinite(shown) ? '—' : format(shown)}</span>;
}
