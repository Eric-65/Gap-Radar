import 'server-only';
import { readFileSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';
import { Marked } from 'marked';

// The docs live in /docs as Markdown (shared with GitBook). SUMMARY.md is the sidebar.
const DIR = join(process.cwd(), 'docs');
const SITE = 'https://gap-radar-phi.vercel.app';
export const REPO_DOCS = 'https://github.com/eric-65/gap-radar/blob/ccr-d3c5d8ad-1xiss1/docs/';

const fileToSlug = (file) => (file === 'README.md' ? '' : file.replace(/\.md$/, '').replace(/\/README$/, ''));
export const hrefFor = (slug) => (slug ? `/docs/${slug}` : '/docs');

/** Sidebar from SUMMARY.md: [{ title, items: [{ title, slug, file }] }]. The first group has no title. */
export function getNav() {
  const groups = [{ title: null, items: [] }];
  for (const line of readFileSync(join(DIR, 'SUMMARY.md'), 'utf8').split('\n')) {
    const h = line.match(/^##\s+(.+)/);
    const item = line.match(/^\s*\*\s+\[(.+?)\]\((.+?)\)/);
    if (h) groups.push({ title: h[1].trim(), items: [] });
    else if (item) groups.at(-1).items.push({ title: item[1], file: item[2], slug: fileToSlug(item[2]) });
  }
  return groups.filter((g) => g.items.length);
}

export const allPages = () => getNav().flatMap((g) => g.items);

export function headingId(text) {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z#0-9]+;/gi, '')
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s/g, '-');
}

/** Render one page. Returns null if the slug isn't in SUMMARY.md. */
export function getDoc(slug = '') {
  const pages = allPages();
  const i = pages.findIndex((p) => p.slug === slug);
  if (i < 0) return null;
  const page = pages[i];
  let src = readFileSync(join(DIR, page.file), 'utf8');

  // YAML front matter: only `description` is used.
  let description = null;
  src = src.replace(/^---\n([\s\S]*?)\n---\n/, (_, fm) => {
    description = fm.match(/^description:\s*(.+)$/m)?.[1].trim() ?? null;
    return '';
  });

  // GitBook hints → callout boxes (blank lines keep the Markdown inside them parsed).
  src = src.replace(/{% hint style="(\w+)" %}([\s\S]*?){% endhint %}/g, (_, style, body) =>
    `<div class="hint hint--${style}">\n\n${body.trim()}\n\n</div>`);

  const dir = posix.dirname(page.file);
  const marked = new Marked({
    gfm: true,
    walkTokens(t) {
      if (t.type === 'link') t.href = fixLink(t.href, dir);
      if (t.type === 'image') t.href = fixImage(t.href, dir);
    },
  });
  let html = marked.parse(src);

  html = html
    .replace(/<h([1-4])>([\s\S]*?)<\/h\1>/g, (_, n, inner) => `<h${n} id="${headingId(inner)}">${inner}</h${n}>`)
    .replace(/<table>/g, '<div class="doc-table"><table>')
    .replace(/<\/table>/g, '</table></div>')
    .replace(/<img /g, '<img loading="lazy" ')
    .replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener noreferrer"')
    .replace(/<input disabled="" type="checkbox">/g, '<input type="checkbox">')
    .replace(/<input checked="" disabled="" type="checkbox">/g, '<input type="checkbox" checked>');
  if (description) html = html.replace(/<\/h1>/, `</h1>\n<p class="doc-lead">${escapeHtml(description)}</p>`);

  return {
    ...page,
    description,
    html,
    prev: pages[i - 1] ?? null,
    next: pages[i + 1] ?? null,
    editUrl: REPO_DOCS + page.file,
  };
}

function fixLink(href, dir) {
  if (href.startsWith(SITE)) return href.slice(SITE.length) || '/';
  if (/^([a-z]+:|#|\/)/i.test(href)) return href;
  const [path, hash] = href.split('#');
  if (!path.endsWith('.md')) return href;
  const file = posix.normalize(posix.join(dir, path));
  return hrefFor(fileToSlug(file)) + (hash ? `#${hash}` : '');
}

function fixImage(href, dir) {
  if (/^([a-z]+:|\/)/i.test(href)) return href;
  const file = posix.normalize(posix.join(dir, href));
  const m = file.match(/^screenshots\/([\w.-]+)$/);
  return m ? `/docs/img/${m[1]}` : href;
}

function escapeHtml(s) {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

/** Screenshot files the docs can show (served by /docs/img/[file]). */
export const screenshotFiles = () => readdirSync(join(DIR, 'screenshots')).filter((f) => /^[\w.-]+\.(jpe?g|png)$/i.test(f));
export const screenshotPath = (file) => join(DIR, 'screenshots', file);
