import Link from 'next/link';
import ImageSlot from '@/components/ImageSlot';
import { IMAGES } from '@/lib/images';

export default function Footer() {
  return (
    <footer className="footer" data-bg="var(--ink)">
      <ImageSlot slot={IMAGES.footer} className="footer__media" sizes="100vw" />
      <div className="wrap footer__inner">
        <p className="kicker" style={{ color: 'var(--cg-yellow)' }}>The weekend has a price</p>
        <h2 className="serif footer__giant">Gap <em>Radar</em></h2>
        <ul className="footer__links mono">
          <li><Link href="/board">Live board</Link></li>
          <li><Link href="/scorecard">Monday scorecard</Link></li>
          <li><Link href="/docs-map">Docs map</Link></li>
          <li><Link href="/docs">Docs</Link></li>
          <li><Link href="/docs/testing">Test it yourself</Link></li>
          <li><a href="https://www.coingecko.com/learn/tokenized-stock-perpetuals-price-discovery" target="_blank" rel="noopener noreferrer">The research ↗</a></li>
        </ul>
        <p className="mono muted" style={{ color: 'rgba(255,255,255,.7)', maxWidth: '60ch', margin: 0 }}>
          Not financial advice. Tokenized stocks carry issuer, liquidity and oracle risk.
        </p>
      </div>
      <div className="footer__bar">Built on CoinGecko API · © 2026</div>
    </footer>
  );
}
