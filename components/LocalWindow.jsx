'use client';
import { useEffect, useState } from 'react';
import { nyParts, nyTime } from '@/lib/market';

/**
 * The coming weekend window (Fri 16:00 → Mon 09:30 New York), shown in the
 * viewer's own time zone and locale. Rendered after mount, because the server
 * doesn't know the viewer's time zone.
 */
export default function LocalWindow() {
  const [text, setText] = useState(null);

  useEffect(() => {
    const p = nyParts(new Date());
    const toFri = (5 - p.dow + 7) % 7;
    const fri = nyTime(p.y, p.m, p.d + toFri, 16, 0);
    const mon = nyTime(p.y, p.m, p.d + toFri + 3, 9, 30);
    const day = new Intl.DateTimeFormat(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' });
    const tz = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' })
      .formatToParts(mon)
      .find((x) => x.type === 'timeZoneName')?.value;
    setText(`${day.format(fri)} to ${day.format(mon)}${tz ? ` ${tz}` : ''}`);
  }, []);

  if (!text) return null;
  return <> For you, that’s {text}.</>;
}
