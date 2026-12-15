// US equity market clock (isomorphic: used by server routes and client countdowns).
// Regular session: Mon–Fri 09:30–16:00 America/New_York. Holidays are not modelled.

const TZ = 'America/New_York';

/** Wall-clock parts of `date` in New York. */
export function nyParts(date = new Date()) {
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  return { dow, y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute, s: +p.second };
}

/** Offset (ms) between NY wall clock and UTC at `date`. */
function nyOffsetMs(date) {
  const p = nyParts(date);
  const asUTC = Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s);
  return asUTC - Math.floor(date.getTime() / 1000) * 1000;
}

/** UTC Date for a NY wall-clock time. */
export function nyTime(y, m, d, h, min = 0) {
  const guess = new Date(Date.UTC(y, m - 1, d, h, min));
  return new Date(guess.getTime() - nyOffsetMs(guess));
}

export function marketState(now = new Date()) {
  const p = nyParts(now);
  const mins = p.h * 60 + p.min;
  const weekday = p.dow >= 1 && p.dow <= 5;
  const open = weekday && mins >= 570 && mins < 960;
  // "Weekend window": Fri 16:00 → Mon 09:30 NY — when tokens trade but the stock doesn't.
  const weekend =
    p.dow === 6 || p.dow === 0 || (p.dow === 5 && mins >= 960) || (p.dow === 1 && mins < 570);
  const label = open ? 'Market open' : weekend ? 'Weekend · Market closed' : 'After hours';
  return { open, weekend, label, nextOpen: nextOpen(now) };
}

/** Next regular-session open (UTC Date). */
export function nextOpen(now = new Date()) {
  const p = nyParts(now);
  for (let i = 0; i < 8; i++) {
    const base = new Date(Date.UTC(p.y, p.m - 1, p.d + i, 12));
    const dow = base.getUTCDay();
    if (dow === 0 || dow === 6) continue;
    const t = nyTime(base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate(), 9, 30);
    if (t > now) return t;
  }
  return null;
}

export function formatCountdown(ms) {
  if (ms <= 0) return '00:00:00';
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${d ? d + 'D ' : ''}${pad(h)}:${pad(m)}:${pad(sec)}`;
}

/** Classify a UNIX-ms timestamp as inside the weekend window (for chart shading). */
export function isWeekendWindow(ts) {
  return marketState(new Date(ts)).weekend;
}
