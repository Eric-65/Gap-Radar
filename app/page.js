import Link from 'next/link';
import ImageSlot from '@/components/ImageSlot';
import { IMAGES } from '@/lib/images';
import { getStats } from '@/lib/data';
import { fmtPct } from '@/lib/gap';

export const revalidate = 60;

export default async function Home() {
  const stats = await getStats();
  const slots = ['fairvalue', 'board', 'scorecard', 'buy'];
  return (
    <main>
      <ImageSlot slot={IMAGES.hero} priority style={{ height: '70vh' }} />
      <section className="wrap" style={{ padding: '32px 0' }}>
        <h1 className="serif" style={{ fontSize: 'var(--fs-hero)', margin: 0 }}>Gap Radar</h1>
        <p className="mono">Weekend fair value for tokenized stocks · data: {stats.source}</p>
        <p className="mono">Live gaps {stats.liveGaps} · Tokens tracked {stats.tokensTracked} · Weekend hit rate {fmtPct(stats.hitRate, 0).replace('+', '')}</p>
        <nav className="mono" style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <Link href="/board">Board →</Link><Link href="/scorecard">Scorecard →</Link><Link href="/docs-map">Docs map →</Link>
        </nav>
      </section>
      <section className="wrap" style={{ display: 'grid', gap: 16 }}>
        {slots.map((k) => <ImageSlot key={k} slot={IMAGES[k]} style={{ aspectRatio: '4/5' }} />)}
        <ImageSlot slot={IMAGES.cta} style={{ aspectRatio: '4/5' }} />
        <ImageSlot slot={IMAGES.footer} style={{ aspectRatio: '1' }} />
      </section>
    </main>
  );
}
