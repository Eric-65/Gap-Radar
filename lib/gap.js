// Gap maths. Isomorphic: the board's mode toggle re-runs this in the browser.

export const THRESHOLD = 0.005; // 0.5% before we call something mispriced

export const MODES = {
  stale: { key: 'stale', label: 'Stale Friday close', short: 'vs Friday close' },
  live: { key: 'live', label: 'Live perp fair value', short: 'vs live perp' },
};

export function pct(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return null;
  return a / b - 1;
}

/** Annotate an asset with both gaps. */
export function withGaps(a) {
  const staleGap = pct(a.tokenPrice, a.lastClose);
  const fairGap = pct(a.tokenPrice, a.perpPrice);
  return { ...a, staleGap, fairGap };
}

export function gapFor(row, mode) {
  return mode === 'stale' ? row.staleGap : row.fairGap;
}

/** 'under' = token cheap vs reference, 'over' = rich, 'fair' within threshold. */
export function signal(gap) {
  if (gap == null) return 'na';
  if (gap <= -THRESHOLD) return 'under';
  if (gap >= THRESHOLD) return 'over';
  return 'fair';
}

/** Sort by absolute gap, biggest mispricing first; unknowns last. */
export function sortRows(rows, mode) {
  return [...rows].sort((x, y) => {
    const gx = gapFor(x, mode);
    const gy = gapFor(y, mode);
    if (gx == null) return 1;
    if (gy == null) return -1;
    return Math.abs(gy) - Math.abs(gx);
  });
}

/**
 * Cases where the stale view lies: it flags a gap the perp says is fair, or misses one.
 */
export function falseSignals(rows) {
  return rows.filter((r) => signal(r.staleGap) !== signal(r.fairGap) && r.fairGap != null).length;
}

export function scoreWeekends(rows) {
  const scored = rows
    .filter((r) => [r.fridayClose, r.weekendFair, r.mondayOpen].every(Number.isFinite))
    .map((r) => {
      const errStale = Math.abs(r.mondayOpen - r.fridayClose) / r.fridayClose;
      const errFair = Math.abs(r.mondayOpen - r.weekendFair) / r.fridayClose;
      return { ...r, errStale, errFair, hit: errFair < errStale };
    });
  const hits = scored.filter((r) => r.hit).length;
  return {
    rows: scored,
    hitRate: scored.length ? hits / scored.length : null,
    hits,
    total: scored.length,
    avgErrStale: avg(scored.map((r) => r.errStale)),
    avgErrFair: avg(scored.map((r) => r.errFair)),
  };
}

function avg(xs) {
  return xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null;
}

// Formatting helpers
export const fmtUsd = (n, d) =>
  n == null || !Number.isFinite(n)
    ? '—'
    : n.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: d ?? (Math.abs(n) >= 1000 ? 0 : 2),
        minimumFractionDigits: d ?? (Math.abs(n) >= 1000 ? 0 : 2),
      });
export const fmtPct = (n, d = 2) =>
  n == null || !Number.isFinite(n) ? '—' : `${n > 0 ? '+' : ''}${(n * 100).toFixed(d)}%`;
export const fmtCompact = (n) =>
  n == null || !Number.isFinite(n)
    ? '—'
    : '$' + Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
