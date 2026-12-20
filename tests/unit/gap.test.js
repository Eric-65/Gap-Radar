import { describe, it, expect } from 'vitest';
import {
  THRESHOLD, pct, withGaps, gapFor, signal, sortRows, falseSignals, scoreWeekends, fmtUsd, fmtPct, fmtCompact,
} from '@/lib/gap';

describe('pct', () => {
  it('returns a / b − 1', () => {
    expect(pct(98, 100)).toBeCloseTo(-0.02);
    expect(pct(110, 100)).toBeCloseTo(0.1);
  });
  it('returns null for missing, zero or non-finite inputs', () => {
    expect(pct(1, 0)).toBeNull();
    expect(pct(null, 1)).toBeNull();
    expect(pct(1, undefined)).toBeNull();
    expect(pct(NaN, 1)).toBeNull();
    expect(pct(1, Infinity)).toBeNull();
  });
});

describe('withGaps', () => {
  it('adds the stale gap (vs last close) and fair gap (vs perp)', () => {
    const r = withGaps({ tokenPrice: 98, lastClose: 102, perpPrice: 98.2 });
    expect(r.staleGap).toBeCloseTo(98 / 102 - 1);
    expect(r.fairGap).toBeCloseTo(98 / 98.2 - 1);
    expect(gapFor(r, 'stale')).toBe(r.staleGap);
    expect(gapFor(r, 'live')).toBe(r.fairGap);
  });
  it('leaves the fair gap empty when there is no perp', () => {
    expect(withGaps({ tokenPrice: 98, lastClose: 100, perpPrice: null }).fairGap).toBeNull();
  });
});

describe('signal', () => {
  it('uses a 0.5% threshold, inclusive at the edges', () => {
    expect(THRESHOLD).toBe(0.005);
    expect(signal(-0.005)).toBe('under');
    expect(signal(-0.0049)).toBe('fair');
    expect(signal(0)).toBe('fair');
    expect(signal(0.0049)).toBe('fair');
    expect(signal(0.005)).toBe('over');
    expect(signal(-0.2)).toBe('under');
  });
  it('returns na with no gap', () => {
    expect(signal(null)).toBe('na');
    expect(signal(undefined)).toBe('na');
  });
});

describe('sortRows', () => {
  const rows = [
    { id: 'a', staleGap: 0.01, fairGap: null },
    { id: 'b', staleGap: -0.05, fairGap: 0.002 },
    { id: 'c', staleGap: 0.03, fairGap: -0.04 },
  ];
  it('puts the biggest absolute gap first and unknowns last', () => {
    expect(sortRows(rows, 'stale').map((r) => r.id)).toEqual(['b', 'c', 'a']);
    expect(sortRows(rows, 'live').map((r) => r.id)).toEqual(['c', 'b', 'a']);
  });
  it('does not mutate its input', () => {
    const copy = rows.map((r) => r.id);
    sortRows(rows, 'live');
    expect(rows.map((r) => r.id)).toEqual(copy);
  });
});

describe('falseSignals', () => {
  it('counts stocks whose signal differs between Friday close and perp', () => {
    const rows = [
      { staleGap: -0.04, fairGap: -0.001 }, // under vs fair: false signal
      { staleGap: -0.04, fairGap: -0.03 }, // under vs under: agrees
      { staleGap: 0.001, fairGap: 0.02 }, // fair vs over: missed signal
      { staleGap: -0.04, fairGap: null }, // no perp: not counted
    ];
    expect(falseSignals(rows)).toBe(2);
  });
});

describe('scoreWeekends', () => {
  it('scores a hit when the weekend call misses by less than Friday close', () => {
    const s = scoreWeekends([
      { fridayClose: 100, weekendFair: 96, mondayOpen: 95 }, // 1% vs 5%: hit
      { fridayClose: 100, weekendFair: 103, mondayOpen: 99.5 }, // 3.5% vs 0.5%: miss
    ]);
    expect(s.total).toBe(2);
    expect(s.hits).toBe(1);
    expect(s.hitRate).toBe(0.5);
    expect(s.rows[0].hit).toBe(true);
    expect(s.rows[0].errFair).toBeCloseTo(0.01);
    expect(s.rows[0].errStale).toBeCloseTo(0.05);
    expect(s.avgErrFair).toBeCloseTo((0.01 + 0.035) / 2);
    expect(s.avgErrStale).toBeCloseTo((0.05 + 0.005) / 2);
  });
  it('treats a tie as a miss', () => {
    expect(scoreWeekends([{ fridayClose: 100, weekendFair: 102, mondayOpen: 100 }]).rows[0].hit).toBe(false);
    expect(scoreWeekends([{ fridayClose: 100, weekendFair: 100, mondayOpen: 100 }]).hits).toBe(0);
  });
  it('skips incomplete weekends and handles none', () => {
    const s = scoreWeekends([{ fridayClose: 100, weekendFair: null, mondayOpen: 101 }]);
    expect(s.total).toBe(0);
    expect(s.hitRate).toBeNull();
    expect(s.avgErrFair).toBeNull();
  });
});

describe('formatters', () => {
  it('formats dollars', () => {
    expect(fmtUsd(98.5)).toBe('$98.50');
    expect(fmtUsd(1234.5)).toBe('$1,235');
    expect(fmtUsd(null)).toBe('—');
  });
  it('formats signed percentages', () => {
    expect(fmtPct(0.0123)).toBe('+1.23%');
    expect(fmtPct(-0.0392)).toBe('-3.92%');
    expect(fmtPct(0)).toBe('0.00%');
    expect(fmtPct(NaN)).toBe('—');
  });
  it('formats compact dollars', () => {
    expect(fmtCompact(3_400_000)).toBe('$3.4M');
    expect(fmtCompact(undefined)).toBe('—');
  });
});
