'use client';
import { useEffect, useState } from 'react';

/** Floating bottom-right pill: Powered by CoinGecko + live API status. */
export default function StatusBadge() {
  const [s, setS] = useState(null);
  useEffect(() => {
    let alive = true;
    const load = () => fetch('/api/status').then((r) => r.json()).then((j) => alive && setS(j)).catch(() => alive && setS({ ok: false, indicator: 'unknown', description: 'status unavailable' }));
    load();
    const t = setInterval(load, 120000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  const dot = !s ? 'dot--idle' : s.ok ? '' : s.indicator === 'unknown' ? 'dot--idle' : s.indicator === 'minor' ? 'dot--warn' : 'dot--bad';
  const title = s ? `CoinGecko API: ${s.description}` : 'Data by CoinGecko API';
  return (
    <a className="badge-float" href="https://status.coingecko.com/" target="_blank" rel="noopener noreferrer" title={title} aria-label={`Powered by CoinGecko API. ${title}`}>
      <span className={`dot ${dot}`} aria-hidden /> Powered by CoinGecko API
    </a>
  );
}
