import Link from 'next/link';
import { getBoard } from '@/lib/data';
import { fmtUsd, fmtPct, fmtCompact, signal } from '@/lib/gap';

export const revalidate = 60;
export const metadata = { title: 'Board' };

export default async function Board() {
  const b = await getBoard();
  return (
    <main className="wrap" style={{ padding: '24px 0' }}>
      <h1 className="serif" style={{ fontSize: 'var(--fs-h1)' }}>Live Board</h1>
      <p className="mono">{b.market.label} · source: {b.source}</p>
      <div style={{ overflowX: 'auto' }}>
        <table className="mono" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead><tr>{['Token', 'Price', 'Perp', 'Last close', 'Gap vs close', 'Gap vs perp', 'Funding', 'Vol 24h'].map((h) => <th key={h} style={{ textAlign: 'left', padding: 6 }}>{h}</th>)}</tr></thead>
          <tbody>
            {b.rows.map((r) => (
              <tr key={r.id} style={{ background: { under: 'var(--cg-green)', over: 'var(--pink)' }[signal(r.fairGap)] }}>
                <td style={{ padding: 6 }}><Link href={`/stock/${r.id}`}>{r.symbol}</Link></td>
                <td>{fmtUsd(r.tokenPrice)}</td><td>{fmtUsd(r.perpPrice)}</td><td>{fmtUsd(r.lastClose)}</td>
                <td>{fmtPct(r.staleGap)}</td><td>{fmtPct(r.fairGap)}</td><td>{fmtPct(r.funding, 4)}</td><td>{fmtCompact(r.volume24h)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
