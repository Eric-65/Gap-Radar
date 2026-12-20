import { Instrument_Serif, JetBrains_Mono, Caveat_Brush, Manrope } from 'next/font/google';
import './globals.css';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import StatusBadge from '@/components/StatusBadge';
import { Analytics } from '@vercel/analytics/next';

const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-instrument-serif', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-jetbrains-mono', display: 'swap' });
// Readable sans for long-form docs pages only (not preloaded elsewhere).
const sans = Manrope({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-manrope', display: 'swap', preload: false });
const hand = Caveat_Brush({ subsets: ['latin'], weight: '400', variable: '--font-caveat-brush', display: 'swap' });

// Share cards must point at the public production domain: per-deployment URLs are login-protected,
// so X/Telegram would fetch a blank image.
const SITE =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  (process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`) ||
  'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'Gap Radar · Weekend Fair Value', template: '%s · Gap Radar' },
  description: 'Tokenized stocks trade 24/7. The stock market does not. Gap Radar uses live perp prices as weekend fair value and scores the call every Monday.',
  openGraph: { type: 'website', siteName: 'Gap Radar', images: [{ url: '/images/og.png', width: 1200, height: 630, alt: 'Gap Radar: the weekend has a price' }] },
  twitter: { card: 'summary_large_image', images: ['/images/og.png'] },
};

export const viewport = {
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#FFD800' }, { media: '(prefers-color-scheme: dark)', color: '#0d0d0c' }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${mono.variable} ${hand.variable} ${sans.variable}`}>
      <body>
        <a href="#main" className="visually-hidden">Skip to content</a>
        <Nav />
        <div id="main">{children}</div>
        <Footer />
        <StatusBadge />
        <Analytics />
      </body>
    </html>
  );
}
