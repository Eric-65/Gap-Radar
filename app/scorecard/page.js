import Reveal from '@/components/Reveal';
import CgLink from '@/components/CgLink';
import Button from '@/components/Button';
import { getScorecard } from '@/lib/data';
import { fmtPct, fmtUsd } from '@/lib/gap';

export const revalidate = 1800;
export const metadata = { title: 'Monday Scorecard' };

export default async function Scorecard() {
  const s = await getScorecard();
  const pctNoSign = (n, d = 1) => (n == null ? '—' : fmtPct(n, d).replace('+', ''));
  const rows = [...s.rows].sort((a, b) => b.week.localeCompare(a.week));
  return (
    <main>
      <section className="block block--green block--grid" style={{ paddingTop: 24 }}>
        <div className="wrap stack-gap">
          <div>
            <p className="kicker">Monday scorecard {s.source === 'demo' && '· demo data'}</p>
            <h1 className="serif" style={{ fontSize: 'var(--fs-h1)', marginTop: 8 }}>Did the weekend <em>call</em> the open?</h1>
          </div>
          <Reveal className="bigstat">
            <span className="hand bigstat__hand">hit rate!</span>
            <div className="bigstat__num">{s.hitRate == null ? '—' : Math.round(s.hitRate * 100)}<span style={{ fontSize: '.4em' }}>%</span></div>
            <p className="mono" style={{ margin: '12px 0 0', maxWidth: '44ch' }}>
              The weekend price beat Friday’s close at predicting Monday’s open <b>{s.hits} of {s.total}</b> times.
            </p>
          </Reveal>
          <div className="kpis">
            <div className="kpi kpi--yellow"><span className="mono">Avg miss · weekend call</span><b>{pctNoSign(s.avgErrFair, 2)}</b></div>
            <div className="kpi kpi--pink"><span className="mono">Avg miss · Friday close</span><b>{pctNoSign(s.avgErrStale, 2)}</b></div>
          </div>
          <Reveal className="panel frame-cyan">
            <div className="panel__head"><h2 className="serif">Every weekend, on the record</h2></div>
            <div className="tbl-scroll">
              <table className="tbl">
                <thead><tr><th>Monday</th><th>Stock</th><th>Fri close</th><th>Weekend call</th><th>Mon open</th><th>Result</th></tr></thead>
                <tbody>
                  {rows.slice(0, 60).map((r) => (
                    <tr key={r.week + r.symbol}>
                      <td className="num">{r.week}</td><td><b>{r.symbol}</b></td>
                      <td className="num">{fmtUsd(r.fridayClose)}</td><td className="num">{fmtUsd(r.weekendFair)}</td><td className="num">{fmtUsd(r.mondayOpen)}</td>
                      <td><span className={`hit ${r.hit ? 'hit--y' : 'hit--n'}`}>{r.hit ? 'Hit' : 'Miss'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="panel__foot"><CgLink k="rwaChart" /></div>
          </Reveal>
          <Reveal className="panel" style={{ padding: 18 }}>
            <h3 className="serif" style={{ fontSize: 'var(--fs-h3)', marginBottom: 8 }}>Method</h3>
            <p style={{ margin: 0 }}>
              Friday close = tokenized price at 16:00 ET Friday. Monday open = tokenized price at 10:00 ET Monday, 30 minutes into the session, when tokens track the stock.
              Weekend call = last tokenized 24/7 price before the open (09:00 ET Monday). CoinGecko does not expose perp price history, so past weekends are scored on the
              24/7 token price. The live board uses perp prices. A “hit” means the weekend call landed closer to Monday’s open than Friday’s close did.
            </p>
          </Reveal>
          <div className="btn-row"><Button href="/board">See this weekend’s board</Button></div>
        </div>
      </section>
    </main>
  );
}
