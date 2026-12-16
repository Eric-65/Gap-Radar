'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import Ticker from '@/components/Ticker';
import LocalWindow from '@/components/LocalWindow';
import { MODES, gapFor, signal, sortRows, falseSignals, fmtUsd, fmtPct, fmtCompact } from '@/lib/gap';
import { formatCountdown } from '@/lib/market';

const usd = (n) => fmtUsd(n);
const pctFmt = (n) => fmtPct(n);

export default function BoardClient({ initial }) {
  const [data, setData] = useState(initial);
  const [mode, setMode] = useState('live');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    const poll = setInterval(() => fetch('/api/board').then((r) => r.json()).then(setData).catch(() => {}), 60000);
    return () => { clearInterval(t); clearInterval(poll); };
  }, []);

  const rows = useMemo(() => sortRows(data.rows, mode), [data.rows, mode]);
  const counts = useMemo(() => {
    const c = { under: 0, over: 0, fair: 0, na: 0 };
    data.rows.forEach((r) => c[signal(gapFor(r, mode))]++);
    return c;
  }, [data.rows, mode]);
  const fakes = falseSignals(data.rows);
  const nextOpen = data.market.nextOpen ? new Date(data.market.nextOpen).getTime() : null;

  return (
    <>
      <section className="board-hero">
        <div className="wrap" style={{ display: 'grid', gap: 18 }}>
          <div className="hero__tags" style={{ marginBottom: 0 }}>
            <span className={`tag ${data.market.weekend ? 'tag--pink' : data.market.open ? 'tag--green' : 'tag--yellow'}`}>
              <span className="dot" aria-hidden /> {data.market.weekend ? 'Market closed · weekend' : data.market.label}
            </span>
            {nextOpen && !data.market.open && (
              <span className="tag tag--ink" suppressHydrationWarning>US open in {formatCountdown(nextOpen - now)}</span>
            )}
            <span className="tag">{data.source === 'live' ? 'Live · 60s' : 'Demo data'}</span>
          </div>
          <h1 className="serif">The <em>Live</em> Board</h1>
          <p className="mono" style={{ maxWidth: '52ch', margin: 0 }}>
            Compare each token with <b>{MODES[mode].label.toLowerCase()}</b>. Flip the switch: {fakes} of {data.rows.length} signals change when you stop trusting Friday.
          </p>
          {!data.market.weekend && (
            <p className="weekday-note mono">
              {data.market.open ? 'Markets are open, so gaps are small.' : 'Markets are closed for the night.'} Gap Radar matters most from Friday 4 PM to Monday 9:30 AM New York time.<LocalWindow />
            </p>
          )}
          <div className="toggle" role="tablist" aria-label="Reference price">
            <motion.span
              className={`toggle__pill toggle__pill--${mode}`}
              layout
              transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              style={{ left: mode === 'stale' ? 4 : '50%' }}
              aria-hidden
            />
            {['stale', 'live'].map((m) => (
              <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)}>{MODES[m].label}</button>
            ))}
          </div>
          <div className="legend">
            <span className="tag tag--green">▼ Underpriced {counts.under}</span>
            <span className="tag tag--pink">▲ Overpriced {counts.over}</span>
            <span className="tag">● Fair {counts.fair}</span>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 40 }}>
        <LayoutGroup>
          <ul className="rows">
            {rows.map((r) => {
              const g = gapFor(r, mode);
              const s = signal(g);
              const ref = mode === 'stale' ? r.lastClose : r.perpPrice;
              return (
                <motion.li key={r.id} layout transition={{ type: 'spring', stiffness: 420, damping: 40 }} className={`row row--${s}`}>
                  <Link href={`/stock/${r.id}`}>
                    <span className="row__logo" aria-hidden>
                      <span>{r.symbol?.slice(0, 4)}</span>
                      {r.image && <i style={{ backgroundImage: `url("${r.image}")` }} />}
                    </span>
                    <span>
                      <span className="row__name">{r.symbol}</span>
                      <span className="mono" style={{ display: 'block', fontSize: '.62rem', opacity: 0.7 }}>{r.name}</span>
                    </span>
                    <span className="row__gap">
                      <b><Ticker value={g} format={pctFmt} /></b>
                      <span className="mono" style={{ fontSize: '.6rem' }}>{s === 'under' ? 'Underpriced' : s === 'over' ? 'Overpriced' : s === 'fair' ? 'Fair' : 'No perp'}</span>
                    </span>
                    <span className="row__meta mono">
                      <div><span>Token</span><Ticker value={r.tokenPrice} format={usd} /></div>
                      <div><span>{mode === 'stale' ? 'Fri close' : 'Perp'}</span><Ticker value={ref} format={usd} /></div>
                      <div><span>{mode === 'stale' ? 'Perp' : 'Fri close'}</span>{fmtUsd(mode === 'stale' ? r.perpPrice : r.lastClose)}</div>
                      <div><span>Funding</span>{fmtPct(r.funding, 4)}</div>
                      <div><span>Vol 24h</span>{fmtCompact(r.volume24h)}</div>
                      <div><span>Perp OI</span>{fmtCompact(r.openInterest)}</div>
                    </span>
                  </Link>
                </motion.li>
              );
            })}
          </ul>
        </LayoutGroup>
      </section>
    </>
  );
}
