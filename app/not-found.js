import Link from 'next/link';

export const metadata = { title: 'Not found' };

export default function NotFound() {
  return (
    <main className="go">
      <p className="kicker">404</p>
      <h1 className="serif">We don’t track <em>that</em> one.</h1>
      <p className="mono muted">Check the address, or pick a stock from the board.</p>
      <Link className="mono" href="/board">See the live board →</Link>
    </main>
  );
}
