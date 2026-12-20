import { notFound } from 'next/navigation';
import ImageSlot from '@/components/ImageSlot';
import Button from '@/components/Button';
import CgLink from '@/components/CgLink';
import Reveal from '@/components/Reveal';
import PriceChart from '@/components/PriceChart';
import { bannerFor } from '@/lib/images';
import { getStock } from '@/lib/data';
import { isWeekendWindow } from '@/lib/market';
import { fmtUsd, fmtPct, fmtCompact, signal } from '@/lib/gap';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: id.toUpperCase() };
}

function weekendWindows(points) {
  const out = [];
  let start = null;
  for (let i = 0; i < points.length; i++) {
    const w = isWeekendWindow(points[i][0]);
    if (w && start == null) start = points[i][0];
    if ((!w || i === points.length - 1) && start != null) { out.push([start, points[i][0]]); start = null; }
  }
  return out;
}

export default async function Stock({ params }) {
  const { id } = await params;
  const stock = await getStock(id);
  if (!stock) notFound();
  const { asset: a, source, market } = stock;
  const priced = a.tokens.filter((t) => t.price != null);
  const cheapest = priced.length ? priced.reduce((m, t) => (t.price < m.price ? t : m)) : null;
  // Buy the cheapest version that lives on Solana.
  const solTokens = a.tokens.filter((t) => t.solanaMint);
  const sol = solTokens.filter((t) => t.price != null).sort((x, y) => x.price - y.price)[0] || solTokens[0];
  const solMap = new Map((a.solanaChart || []).map(([t, p]) => [Math.round(t / 3600e3), p]));
  const chart = (a.chart || []).map(([t, p]) => ({ t, price: p, sol: solMap.get(Math.round(t / 3600e3)) ?? null }));
  const s = signal(a.fairGap);

  return (
    <main>
      <section className="banner">
        <ImageSlot slot={bannerFor(a.symbol)} priority />
        <div className="banner__title">
          <span className="hand banner__overlay">{s === 'under' ? 'Cheap vs perp' : s === 'over' ? 'Rich vs perp' : 'Fair Value'}</span>
          <h1 className="serif">{a.name} <em>({a.symbol})</em></h1>
        </div>
      </section>

      <section className="block block--yellow block--grid" style={{ paddingTop: 28 }}>
        <div className="wrap stack-gap">
          <div className="hero__tags" style={{ margin: 0 }}>
            <span className={`tag ${market.weekend ? 'tag--pink' : 'tag--green'}`}><span className="dot" aria-hidden /> {market.label}</span>
            {source === 'demo' && <span className="tag tag--ink">Demo data</span>}
          </div>
          <div className="kpis">
            <div className="kpi"><span className="mono">Token</span><b>{fmtUsd(a.tokenPrice)}</b></div>
            <div className="kpi kpi--green"><span className="mono">Perp fair value</span><b>{fmtUsd(a.perpPrice)}</b></div>
            <div className={`kpi ${s === 'under' ? 'kpi--green' : s === 'over' ? 'kpi--pink' : ''}`}><span className="mono">Gap vs perp</span><b>{fmtPct(a.fairGap)}</b></div>
            <div className="kpi kpi--yellow"><span className="mono">Gap vs Fri close</span><b>{fmtPct(a.staleGap)}</b></div>
          </div>

          <Reveal className="panel frame-cyan">
            <div className="panel__head"><h2 className="serif">Price, weekends shaded</h2><span className="tag tag--pink">Weekend window</span></div>
            <div className="chart-box"><PriceChart data={chart} weekends={weekendWindows(a.chart || [])} perp={a.perpPrice} close={a.lastClose} /></div>
            <div className="panel__foot" style={{ gap: 16, flexWrap: 'wrap' }}><CgLink k="rwaChart" />{a.solanaChart && <CgLink k="coinChart" />}</div>
          </Reveal>

          <Reveal className="panel frame-green">
            <div className="panel__head"><h2 className="serif">Every issuer’s version</h2></div>
            <div className="tbl-scroll">
              <table className="tbl">
                <thead><tr><th>Token</th><th>Issuer</th><th>Price</th><th>Vs perp</th><th>Vol 24h</th></tr></thead>
                <tbody>
                  {a.tokens.map((t) => (
                    <tr key={t.id} className={t === cheapest ? 'cheapest' : ''}>
                      <td><b>{t.symbol}</b>{t === cheapest && <> <span className="hit hit--y">Cheapest</span></>}{t.solanaMint && <div className="mono muted" style={{ fontSize: '.58rem' }}>On Solana</div>}</td>
                      <td>{t.issuer}</td>
                      <td className="num">{fmtUsd(t.price)}</td>
                      <td className="num">{fmtPct(t.price && a.perpPrice ? t.price / a.perpPrice - 1 : null)}</td>
                      <td className="num">{fmtCompact(t.volume24h)}</td>
                    </tr>
                  ))}
                  {!a.tokens.length && <tr><td colSpan={5}>No issuer data.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="panel__foot" style={{ gap: 16, flexWrap: 'wrap' }}><CgLink k="rwaDetail" /><CgLink k="rwaTickers" /></div>
          </Reveal>

          <Reveal className="panel frame-pink">
            <div className="panel__head"><h2 className="serif">Perp venues &amp; funding</h2></div>
            <div className="tbl-scroll">
              <table className="tbl">
                <thead><tr><th>Venue</th><th>Perp</th><th>Funding</th><th>OI</th><th>Vol 24h</th></tr></thead>
                <tbody>
                  {a.venues.map((v) => (
                    <tr key={v.name + v.symbol}>
                      <td><b>{v.name}</b><div className="mono muted" style={{ fontSize: '.58rem' }}>{v.symbol}</div></td>
                      <td className="num">{fmtUsd(v.price)}</td>
                      <td className="num">{fmtPct(v.funding, 4)}</td>
                      <td className="num">{fmtCompact(v.openInterest)}</td>
                      <td className="num">{fmtCompact(v.volume24h)}</td>
                    </tr>
                  ))}
                  {!a.venues.length && <tr><td colSpan={5}>No perp market found for this stock.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="panel__foot" style={{ gap: 16, flexWrap: 'wrap' }}><CgLink k="derivatives" /><CgLink k="underlyings" /></div>
          </Reveal>

          <Reveal className="panel frame-mint">
            <div className="panel__head"><h2 className="serif">Solana pools</h2></div>
            <div className="tbl-scroll">
              <table className="tbl">
                <thead><tr><th>Pool</th><th>DEX</th><th>TVL</th><th>Vol 24h</th></tr></thead>
                <tbody>
                  {a.pools.map((p) => (
                    <tr key={p.address}><td><b>{p.name}</b></td><td>{p.dex}</td><td className="num">{fmtCompact(p.reserveUsd)}</td><td className="num">{fmtCompact(p.volume24h)}</td></tr>
                  ))}
                  {!a.pools.length && <tr><td colSpan={4}>No Solana pools found.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="panel__foot"><CgLink k="tokenPools" /></div>
          </Reveal>

          <div className="btn-row">
            {sol ? (
              <Button href={`/go/${(a.symbol || a.id).toLowerCase()}`} variant="green" prefetch={false}>Buy {sol.symbol} via Jupiter</Button>
            ) : (
              <span className="tag">No Solana token for this stock yet</span>
            )}
            <Button href="/board" variant="white">Back to board</Button>
          </div>
          <p className="mono muted" style={{ margin: 0, fontSize: '.62rem' }}>Opens Jupiter in a new tab. Connect Phantom there. Not financial advice.</p>
        </div>
      </section>
    </main>
  );
}
