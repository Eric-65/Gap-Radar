import { getScorecard } from '@/lib/data';
import { fmtPct } from '@/lib/gap';

export const revalidate = 1800;
export const metadata = { title: 'Monday Scorecard' };

export default async function Scorecard() {
  const s = await getScorecard();
  return (
    <main className="wrap" style={{ padding: '24px 0' }}>
      <h1 className="serif" style={{ fontSize: 'var(--fs-h1)' }}>Monday Scorecard</h1>
      <div style={{ background: 'var(--cg-yellow)', padding: 24 }}>
        <div className="serif" style={{ fontSize: 'var(--fs-hero)' }}>{fmtPct(s.hitRate, 0).replace('+', '')}</div>
        <p className="mono">Weekend price beat Friday close {s.hits}/{s.total} times · source: {s.source}</p>
      </div>
    </main>
  );
}
