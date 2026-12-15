import BoardClient from '@/components/BoardClient';
import CgLink from '@/components/CgLink';
import { getBoard, getRwaPools, getTrendingSolana, getFearGreed } from '@/lib/data';
import { fmtCompact, fmtPct } from '@/lib/gap';

export const revalidate = 60;
export const metadata = { title: 'Live Board' };

function PoolList({ title, items, k, frame, render }) {
  return (
    <div className={`panel ${frame}`}>
      <div className="panel__head"><h3 className="serif">{title}</h3></div>
      <div className="tbl-scroll">
        <table className="tbl">
          <tbody>{items.map((p) => <tr key={p.address}>{render(p)}</tr>)}</tbody>
        </table>
      </div>
      <div className="panel__foot"><CgLink k={k} /></div>
    </div>
  );
}

export default async function Board() {
  const [board, rwaPools, trending, fg] = await Promise.all([getBoard(), getRwaPools(), getTrendingSolana(), getFearGreed()]);
  return (
    <main>
      <BoardClient initial={board} />
      <section className="block block--white block--grid">
        <div className="wrap stack-gap">
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <CgLink k="rwaMarkets" /><CgLink k="derivatives" /><CgLink k="underlyings" />
          </div>
          <div className="kpis">
            <div className="kpi kpi--yellow"><span className="mono">Fear &amp; Greed</span><b>{fg.data.value}</b><span className="mono">{String(fg.data.sentiment).replace('_', ' ')}</span></div>
            <div className="kpi kpi--green"><span className="mono">Stock pools on Solana</span><b>{rwaPools.data.length}</b><span className="mono">Megafilter rwa_stock</span></div>
          </div>
          <CgLink k="fearGreed" />
          <PoolList
            title="Where tokenized stocks trade on Solana"
            items={rwaPools.data}
            k="megafilter"
            frame="frame-cyan"
            render={(p) => (<><td><b>{p.name}</b><div className="mono muted" style={{ fontSize: '.6rem' }}>{p.dex}</div></td><td className="num">TVL {fmtCompact(p.reserveUsd)}</td><td className="num">Vol {fmtCompact(p.volume24h)}</td></>)}
          />
          <PoolList
            title="Trending on Solana"
            items={trending.data}
            k="trendingPools"
            frame="frame-pink"
            render={(p) => (<><td><b>{p.name}</b><div className="mono muted" style={{ fontSize: '.6rem' }}>{p.dex}</div></td><td className="num">Vol {fmtCompact(p.volume24h)}</td><td className="num">{p.change24h != null ? fmtPct(p.change24h / 100) : ''}</td></>)}
          />
        </div>
      </section>
    </main>
  );
}
