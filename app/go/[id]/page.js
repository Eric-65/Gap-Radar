import Link from 'next/link';
import { notFound } from 'next/navigation';
import JupiterRedirect from '@/components/JupiterRedirect';
import { getStock } from '@/lib/data';

// Countable "Buy" click: this page is a page view in Vercel Web Analytics (free plan has no custom events),
// then it forwards to Jupiter for the cheapest Solana version of the stock.
export const revalidate = 60;
export const metadata = { title: 'Opening Jupiter', robots: { index: false } };

export default async function Go({ params }) {
  const { id } = await params;
  const stock = await getStock(id);
  if (!stock) notFound();
  const { asset: a } = stock;
  const sol = a.tokens.filter((t) => t.solanaMint).sort((x, y) => (x.price ?? Infinity) - (y.price ?? Infinity))[0];
  if (!sol) {
    return (
      <main className="go">
        <h1 className="serif">No Solana token for {a.symbol} yet.</h1>
        <Link className="mono" href={`/stock/${a.id}`}>← Back to {a.name}</Link>
      </main>
    );
  }
  const url = `https://jup.ag/swap/USDC-${sol.solanaMint}`;
  return (
    <main className="go">
      <p className="kicker">Leaving Gap Radar</p>
      <h1 className="serif">Opening Jupiter for <em>{sol.symbol}</em>…</h1>
      <JupiterRedirect url={url} />
      <a className="mono" href={url} rel="noopener noreferrer">Not redirected? Tap here →</a>
      <p className="mono muted" style={{ fontSize: '.62rem' }}>Connect Phantom on Jupiter. Not financial advice.</p>
    </main>
  );
}
