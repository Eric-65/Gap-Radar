import ImageSlot from '@/components/ImageSlot';
import Button from '@/components/Button';
import Reveal from '@/components/Reveal';
import BgShifter from '@/components/BgShifter';
import CgLink from '@/components/CgLink';
import { IMAGES } from '@/lib/images';
import { getBoard, getScorecard } from '@/lib/data';
import { fmtPct, fmtUsd, signal } from '@/lib/gap';

export const revalidate = 60;

const FEATURES = [
  {
    key: 'fairvalue', overlay: 'Fair Value', frame: 'var(--cyan)', bg: '#FFD800',
    title: 'Friday’s close is stale by Saturday.',
    body: 'Other trackers compare a 24/7 token with a price frozen at 4pm Friday. We compare it with the live perpetual future: where traders with leverage think the stock is right now.',
  },
  {
    key: 'board', overlay: 'Live Board', frame: 'var(--pink)', bg: '#3EC6F2',
    title: 'One switch. The board re-sorts itself.',
    body: 'Flip between “stale Friday close” and “live perp fair value” and watch false signals disappear. Green means the token is cheap vs fair value, pink means rich.',
  },
  {
    key: 'scorecard', overlay: 'Monday Call', frame: 'var(--cg-green)', bg: '#F59BD0',
    title: 'Every Monday, we mark our own homework.',
    body: 'When the bell rings, we score whether the weekend price called the open better than Friday’s close. Hit rate, error and every weekend on the record.',
  },
  {
    key: 'buy', overlay: 'Buy on Solana', frame: 'var(--cg-yellow)', bg: '#4CD000',
    title: 'Found the cheap one? Buy it in two taps.',
    body: 'Every issuer’s version side by side, cheapest highlighted, Solana pools listed, and a Jupiter swap link ready for Phantom.',
  },
];

const PRIOR_ART = [
  ['PlumS', 'Tracks tokenized stock prices against the last stock-market close.', 'Live perp fair value instead of a stale close, so weekend gaps are real, not artefacts.'],
  ['Issuer dashboards (xStocks, Ondo, etc.)', 'Show their own token’s price and NAV.', 'Every issuer side by side, cheapest highlighted, across Solana pools.'],
  ['Perp venues', 'Show perp price and funding for their own market.', 'Perps aggregated across venues and set against the token, with funding.'],
  ['CoinGecko research', 'Showed tokenized-stock perps lead price discovery when markets are closed.', 'Turns that finding into a live board and a weekly, scored Monday call.'],
];

export default async function Home() {
  const [board, score] = await Promise.all([getBoard(), getScorecard()]);
  const live = board.rows.filter((r) => r.fairGap != null);
  const liveGaps = live.filter((r) => signal(r.fairGap) !== 'fair').length;
  const top = [...live].sort((a, b) => Math.abs(b.fairGap) - Math.abs(a.fairGap)).slice(0, 8);
  const hit = score.hitRate == null ? '—' : `${Math.round(score.hitRate * 100)}%`;

  return (
    <main>
      <BgShifter />
      {/* ---------- HERO ---------- */}
      <section className="hero" data-bg="#FFD800">
        <div className="blob" style={{ top: '-10%', right: '-30%' }} aria-hidden />
        <div className="wrap hero__grid">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className="hero__tags">
              <span className={`tag ${board.market.weekend ? 'tag--pink' : 'tag--green'}`}><span className="dot" aria-hidden /> {board.market.label}</span>
              <span className="tag">{board.rows.length} tokenized stocks</span>
              {board.source === 'demo' && <span className="tag tag--ink">Demo data</span>}
            </div>
            <Reveal as="h1" className="serif hero__title">The weekend <em>has</em> a price.</Reveal>
            <p className="hero__lede mono">Tokenized stocks trade 24/7. Wall Street doesn’t. Gap Radar uses live perp prices as weekend fair value, flags what’s truly mispriced, then scores the call every Monday.</p>
            <div className="btn-row">
              <Button href="/board">Open the board</Button>
              <Button href="/scorecard" variant="white">Monday scorecard</Button>
            </div>
          </div>
          <Reveal className="hero__media" style={{ marginTop: 28 }}>
            <ImageSlot slot={IMAGES.hero} priority sizes="(min-width: 900px) 45vw, 100vw" />
            <span className="hand hero__overlay">Weekend Gap</span>
          </Reveal>
        </div>
      </section>

      {/* ---------- LIVE MARQUEE ---------- */}
      <div className="marquee" aria-label="Live gaps vs perp fair value">
        <div className="marquee__track">
          {[0, 1].map((k) => (
            <span key={k} aria-hidden={k === 1} style={{ display: 'inline-flex', gap: 32 }}>
              {top.map((r) => {
                const s = signal(r.fairGap);
                return (
                  <span key={r.id}>
                    {r.symbol} {fmtUsd(r.tokenPrice)} {s === 'under' ? <b>▼ {fmtPct(r.fairGap)}</b> : s === 'over' ? <i>▲ {fmtPct(r.fairGap)}</i> : <>● {fmtPct(r.fairGap)}</>}
                  </span>
                );
              })}
            </span>
          ))}
        </div>
      </div>

      {/* ---------- STACKED FEATURE CARDS ---------- */}
      <section className="stack" data-bg="#FFD800">
        <div className="wrap">
          <Reveal className="stack__head">
            <p className="kicker">How it works · 4 steps</p>
            <h2 className="serif">Stop trusting <em>Friday.</em></h2>
          </Reveal>
          <ol className="stack__list">
            {FEATURES.map((f, i) => (
              <li key={f.key} className="stack__item" style={{ '--i': i }} data-bg={f.bg}>
                <article className="fcard" style={{ '--frame-c': f.frame }}>
                  <div className="fcard__media">
                    <ImageSlot slot={IMAGES[f.key]} sizes="(min-width: 700px) 50vw, 100vw" />
                    <span className="tag fcard__num">0{i + 1} / 04</span>
                    <span className="hand fcard__overlay">{f.overlay}</span>
                  </div>
                  <div className="fcard__body">
                    <h3 className="serif">{f.title}</h3>
                    <p>{f.body}</p>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- STAT CAROUSEL ---------- */}
      <section className="block block--white block--grid" data-bg="#FFFFFF">
        <div className="wrap">
          <Reveal>
            <p className="kicker">Live from the radar</p>
            <h2 className="serif" style={{ fontSize: 'var(--fs-h2)', margin: '8px 0 20px' }}>Numbers, not vibes.</h2>
          </Reveal>
        </div>
        <div className="carousel" tabIndex={0} aria-label="Live stats">
          <article className="qcard qcard--yellow">
            <div className="qcard__mark" aria-hidden>“</div>
            <div className="qcard__stat">{liveGaps}</div>
            <p>Tokens trading at least 0.5% away from live perp fair value right now.</p>
            <div className="qcard__name">Live gaps</div>
          </article>
          <article className="qcard qcard--green">
            <div className="qcard__mark" aria-hidden>“</div>
            <div className="qcard__stat">{hit}</div>
            <p>Weekends where the weekend price beat Friday’s close at calling Monday’s open ({score.hits}/{score.total}).</p>
            <div className="qcard__name">Weekend hit rate</div>
          </article>
          <article className="qcard">
            <div className="qcard__mark" aria-hidden>“</div>
            <div className="qcard__stat">{board.rows.length}</div>
            <p>Tokenized stocks tracked across issuers, perps and Solana pools.</p>
            <div className="qcard__name">Tokens tracked</div>
          </article>
          <article className="qcard qcard--pink">
            <div className="qcard__mark" aria-hidden>“</div>
            <div className="qcard__stat">{score.avgErrFair != null ? fmtPct(score.avgErrFair, 1).replace('+', '') : '—'}</div>
            <p>Average miss of the weekend call vs Monday’s open. Friday’s close missed by {score.avgErrStale != null ? fmtPct(score.avgErrStale, 1).replace('+', '') : '—'}.</p>
            <div className="qcard__name">Average error</div>
          </article>
        </div>
        <div className="wrap" style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <CgLink k="rwaMarkets" /><CgLink k="derivatives" />
        </div>
      </section>

      {/* ---------- PRIOR ART ---------- */}
      <section className="block block--green block--grid" data-bg="#4CD000">
        <div className="wrap">
          <Reveal>
            <p className="kicker">Prior art · credit where due</p>
            <h2 className="serif" style={{ fontSize: 'var(--fs-h2)', margin: '8px 0 20px' }}>Standing on good shoulders.</h2>
          </Reveal>
          <Reveal className="panel">
            <div className="tbl-scroll">
              <table className="tbl">
                <thead><tr><th>Who</th><th>What they do</th><th>What Gap Radar adds</th></tr></thead>
                <tbody>
                  {PRIOR_ART.map(([who, does, adds]) => (
                    <tr key={who}>
                      <td><span className="serif" style={{ fontSize: '1.3rem' }}>{who}</span></td>
                      <td>{does}</td>
                      <td><b>{adds}</b></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="panel__foot">
              <a className="cg-link" href="https://www.coingecko.com/learn/tokenized-stock-perpetuals-price-discovery" target="_blank" rel="noopener noreferrer">Read the CoinGecko research ↗</a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="block block--cyanmint cta" data-bg="#2FE3C6">
        <div className="blob" style={{ bottom: '-30%', left: '-30%' }} aria-hidden />
        <div className="wrap cta__grid" style={{ position: 'relative', zIndex: 1 }}>
          <Reveal>
            <p className="kicker">Saturday, 2:14am. Market closed.</p>
            <h2 className="serif" style={{ margin: '10px 0 24px' }}>Ready to trade the <em>weekend?</em></h2>
            <div className="btn-row">
              <Button href="/board">Launch app</Button>
              <Button href="/docs-map" variant="pink">See the API map</Button>
            </div>
          </Reveal>
          <Reveal className="cta__media">
            <ImageSlot slot={IMAGES.cta} sizes="(min-width: 860px) 50vw, 100vw" />
          </Reveal>
        </div>
      </section>
    </main>
  );
}
