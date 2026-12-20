import { describe, it, expect } from 'vitest';
import { nyParts, nyTime, marketState, nextOpen, formatCountdown, isWeekendWindow } from '@/lib/market';

const at = (iso) => new Date(iso);

describe('nyTime', () => {
  it('converts New York wall-clock time in winter (UTC−5)', () => {
    expect(nyTime(2026, 12, 18, 16, 0).toISOString()).toBe('2026-12-18T21:00:00.000Z');
  });
  it('converts New York wall-clock time in summer (UTC−4)', () => {
    expect(nyTime(2026, 7, 15, 9, 30).toISOString()).toBe('2026-07-15T13:30:00.000Z');
  });
  it('round-trips through nyParts', () => {
    const p = nyParts(nyTime(2026, 3, 9, 9, 30));
    expect([p.dow, p.h, p.min]).toEqual([1, 9, 30]);
  });
});

describe('marketState', () => {
  const cases = [
    // [UTC time, open, weekend, label]
    ['2026-12-16T15:00:00Z', true, false, 'Market open'], // Wed 10:00 ET
    ['2026-12-16T14:29:00Z', false, false, 'After hours'], // Wed 09:29 ET
    ['2026-12-16T14:30:00Z', true, false, 'Market open'], // Wed 09:30 ET, opening bell
    ['2026-12-16T21:00:00Z', false, false, 'After hours'], // Wed 16:00 ET, closing bell
    ['2026-12-18T20:59:00Z', true, false, 'Market open'], // Fri 15:59 ET
    ['2026-12-18T21:00:00Z', false, true, 'Weekend · Market closed'], // Fri 16:00 ET
    ['2026-12-19T17:00:00Z', false, true, 'Weekend · Market closed'], // Sat
    ['2026-12-20T17:00:00Z', false, true, 'Weekend · Market closed'], // Sun
    ['2026-12-21T14:29:00Z', false, true, 'Weekend · Market closed'], // Mon 09:29 ET
    ['2026-12-21T14:30:00Z', true, false, 'Market open'], // Mon 09:30 ET
    ['2026-07-17T19:59:00Z', true, false, 'Market open'], // Fri 15:59 EDT (summer)
    ['2026-07-17T20:00:00Z', false, true, 'Weekend · Market closed'], // Fri 16:00 EDT
  ];
  it.each(cases)('%s → open %s, weekend %s', (iso, open, weekend, label) => {
    const s = marketState(at(iso));
    expect(s.open).toBe(open);
    expect(s.weekend).toBe(weekend);
    expect(s.label).toBe(label);
  });
});

describe('nextOpen', () => {
  it('jumps from the weekend to Monday 09:30 ET', () => {
    expect(nextOpen(at('2026-12-19T12:00:00Z')).toISOString()).toBe('2026-12-21T14:30:00.000Z');
  });
  it('is later today before the bell, tomorrow after it', () => {
    expect(nextOpen(at('2026-12-16T13:00:00Z')).toISOString()).toBe('2026-12-16T14:30:00.000Z');
    expect(nextOpen(at('2026-12-16T15:00:00Z')).toISOString()).toBe('2026-12-17T14:30:00.000Z');
  });
  it('handles the switch to daylight saving (Sun 8 Mar 2026)', () => {
    expect(nextOpen(at('2026-03-08T12:00:00Z')).toISOString()).toBe('2026-03-09T13:30:00.000Z');
  });
  it('handles the switch back (Sun 1 Nov 2026)', () => {
    expect(nextOpen(at('2026-11-01T12:00:00Z')).toISOString()).toBe('2026-11-02T14:30:00.000Z');
  });
});

describe('formatCountdown', () => {
  it('formats hours, minutes and seconds, with days when needed', () => {
    expect(formatCountdown(0)).toBe('00:00:00');
    expect(formatCountdown(-5)).toBe('00:00:00');
    expect(formatCountdown(61_000)).toBe('00:01:01');
    expect(formatCountdown((2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000)).toBe('2D 03:04:05');
  });
});

describe('isWeekendWindow', () => {
  it('shades Saturday and not Wednesday', () => {
    expect(isWeekendWindow(Date.parse('2026-12-19T12:00:00Z'))).toBe(true);
    expect(isWeekendWindow(Date.parse('2026-12-16T12:00:00Z'))).toBe(false);
  });
});
