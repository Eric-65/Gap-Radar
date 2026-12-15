import ImageSlot from '@/components/ImageSlot';
import { bannerFor } from '@/lib/images';
import { getStock } from '@/lib/data';
import { fmtUsd, fmtPct, fmtCompact } from '@/lib/gap';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: id.toUpperCase() };
}

export default async function Stock({ params }) {
  const { id } = await params;
  const { asset: a, source } = await getStock(id);
  const priced = a.tokens.filter((t) => t.price != null);
  const cheapest = priced.length ? priced.reduce((m, t) => (t.price < m.price ? t : m)) : null;
  const sol = a.tokens.find((t) => t.solanaMint);
  return (
    <main>
      <ImageSlot slot={bannerFor(a.symbol)} style={{ height: '40vh' }} priority />
      <section className="wrap" style={{ padding: '24px 0' }}>
        <h1 className="serif" style={{ fontSize: 'var(--fs-h1)' }}>{a.name}</h1>
        <p className="mono">source: {source} · token {fmtUsd(a.tokenPrice)} · perp {fmtUsd(a.perpPrice)} · gap {fmtPct(a.fairGap)}</p>
        <h2 className="serif">Issuers</h2>
        <ul className="mono">{a.tokens.map((t) => <li key={t.id} style={{ fontWeight: t === cheapest ? 700 : 400 }}>{t.symbol} · {t.issuer} · {fmtUsd(t.price)} {t === cheapest && '← cheapest'}</li>)}</ul>
        <h2 className="serif">Perp venues</h2>
        <ul className="mono">{a.venues.map((v) => <li key={v.name + v.symbol}>{v.name} · {fmtUsd(v.price)} · funding {fmtPct(v.funding, 4)}</li>)}</ul>
        <h2 className="serif">Solana pools</h2>
        <ul className="mono">{a.pools.map((p) => <li key={p.address}>{p.name} · {p.dex} · TVL {fmtCompact(p.reserveUsd)}</li>)}</ul>
        {sol && <a className="mono" href={`https://jup.ag/swap/USDC-${sol.solanaMint}`} target="_blank" rel="noopener noreferrer">Buy via Jupiter →</a>}
      </section>
    </main>
  );
}
