import Link from 'next/link';
import { notFound } from 'next/navigation';
import DocChecklist from '@/components/DocChecklist';
import { allPages, getDoc, hrefFor } from '@/lib/docs';

export const dynamicParams = false;

export function generateStaticParams() {
  return allPages().map((p) => ({ slug: p.slug ? p.slug.split('/') : [] }));
}

const slugOf = async (params) => ((await params).slug || []).join('/');

export async function generateMetadata({ params }) {
  const doc = getDoc(await slugOf(params));
  if (!doc) return {};
  return { title: doc.slug ? `${doc.title} · Docs` : 'Docs', description: doc.description || undefined };
}

export default async function DocPage({ params }) {
  const doc = getDoc(await slugOf(params));
  if (!doc) notFound();
  const hasChecklist = doc.html.includes('type="checkbox"');

  return (
    <main className="doc-wrap">
      {hasChecklist && <DocChecklist storageKey={`gap-radar:docs:${doc.slug}`} />}
      <article className="doc" dangerouslySetInnerHTML={{ __html: doc.html }} />
      <nav className="doc-pager" aria-label="Previous and next page">
        {doc.prev ? (
          <Link href={hrefFor(doc.prev.slug)} className="doc-pager__link">
            <span className="mono">‹ Previous page</span>
            <b>{doc.prev.title}</b>
          </Link>
        ) : <span />}
        {doc.next && (
          <Link href={hrefFor(doc.next.slug)} className="doc-pager__link doc-pager__link--next">
            <span className="mono">Next page ›</span>
            <b>{doc.next.title}</b>
          </Link>
        )}
      </nav>
      <p className="doc-edit mono">
        <a href={doc.editUrl} target="_blank" rel="noopener noreferrer">Edit this page on GitHub ↗</a>
      </p>
    </main>
  );
}
