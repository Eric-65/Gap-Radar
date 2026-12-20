import DocsSidebar from '@/components/DocsSidebar';
import { getNav, hrefFor } from '@/lib/docs';

export default function DocsLayout({ children }) {
  const nav = getNav().map((g) => ({ ...g, items: g.items.map((p) => ({ title: p.title, href: hrefFor(p.slug) })) }));
  return (
    <div className="docs">
      <DocsSidebar nav={nav} />
      <div className="docs__main">{children}</div>
    </div>
  );
}
