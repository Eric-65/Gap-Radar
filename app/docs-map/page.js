import { ENDPOINT_LIST, } from '@/lib/endpoints';
import { CG_BASE } from '@/lib/coingecko';

export const metadata = { title: 'Docs Map' };

export default function DocsMap() {
  return (
    <main className="wrap" style={{ padding: '24px 0' }}>
      <h1 className="serif" style={{ fontSize: 'var(--fs-h1)' }}>Docs Map</h1>
      <p className="mono">Base: {CG_BASE}</p>
      {ENDPOINT_LIST.map((e) => (
        <article key={e.key} style={{ borderTop: '1px solid var(--line)', padding: '12px 0' }}>
          <code>GET {e.path}{e.params ? `?${e.params}` : ''}</code>
          <p>{e.powers}</p>
          <a className="mono" href={e.docs} target="_blank" rel="noopener noreferrer">Docs ↗</a>
        </article>
      ))}
    </main>
  );
}
