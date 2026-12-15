import Reveal from '@/components/Reveal';
import { ENDPOINT_LIST } from '@/lib/endpoints';
import { CG_BASE } from '@/lib/coingecko';

export const metadata = { title: 'Docs Map' };
const FRAMES = ['frame-cyan', 'frame-pink', 'frame-green', 'frame-yellow', 'frame-mint'];

export default function DocsMap() {
  return (
    <main>
      <section className="block block--yw" style={{ paddingTop: 24 }}>
        <div className="wrap stack-gap">
          <div>
            <p className="kicker">Docs map · {ENDPOINT_LIST.length} endpoints</p>
            <h1 className="serif" style={{ fontSize: 'var(--fs-h1)', marginTop: 8 }}>Every call, <em>mapped.</em></h1>
            <p className="mono" style={{ maxWidth: '60ch' }}>
              All requests run server-side against <code>{CG_BASE}</code> with the <code>x-cg-pro-api-key</code> header, cached 30–60s. The key never reaches the browser.
            </p>
          </div>
          <div className="ep-grid">
            {ENDPOINT_LIST.map((e, i) => (
              <Reveal key={e.key} as="article" className={`ep ${FRAMES[i % FRAMES.length]}`}>
                <code>GET {e.path}{e.params ? `?${e.params}` : ''}</code>
                <p>{e.powers}</p>
                <a className="cg-link" href={e.docs} target="_blank" rel="noopener noreferrer">CoinGecko docs ↗</a>
              </Reveal>
            ))}
            <Reveal as="article" className="ep frame-cyan">
              <code>GET https://status.coingecko.com/</code>
              <p>The live API status dot in the floating “Powered by CoinGecko” badge.</p>
              <a className="cg-link" href="https://status.coingecko.com/" target="_blank" rel="noopener noreferrer">Status page ↗</a>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}
