import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { getNav, allPages, getDoc, headingId, screenshotFiles } from '@/lib/docs';

describe('docs', () => {
  const pages = allPages();

  it('every page in SUMMARY.md exists and renders', () => {
    expect(pages.length).toBeGreaterThan(10);
    for (const p of pages) {
      expect(existsSync(`docs/${p.file}`), p.file).toBe(true);
      expect(getDoc(p.slug).html).toContain('<h1');
    }
  });

  it('groups the sidebar by section', () => {
    const titles = getNav().map((g) => g.title);
    expect(titles).toEqual([null, 'Use Gap Radar', 'How it works', 'For developers', 'More']);
  });

  it('every internal link points at a real docs page, and every image at a real screenshot', () => {
    const slugs = new Set(pages.map((p) => (p.slug ? `/docs/${p.slug}` : '/docs')));
    const shots = new Set(screenshotFiles());
    for (const p of pages) {
      const { html } = getDoc(p.slug);
      for (const [, href] of html.matchAll(/href="(\/docs(?:\/[^"#]*)?)["#]/g)) expect(slugs.has(href), `${p.file} → ${href}`).toBe(true);
      for (const [, src] of html.matchAll(/src="([^"]+)"/g)) {
        expect(src.startsWith('/docs/img/'), `${p.file} image ${src}`).toBe(true);
        expect(shots.has(src.slice('/docs/img/'.length))).toBe(true);
      }
      expect(html, `${p.file} has a raw .md link`).not.toMatch(/href="[^"]+\.md[#"]/);
      expect(html, `${p.file} has an unconverted GitBook tag`).not.toContain('{%');
    }
  });

  it('every #anchor link on a page has a matching heading', () => {
    for (const p of pages) {
      const { html } = getDoc(p.slug);
      for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) expect(html, `${p.file} #${id}`).toContain(`id="${id}"`);
    }
  });

  it('turns hints into callouts and the checklist into tickable boxes', () => {
    expect(getDoc('use/buy').html).toContain('class="hint hint--info"');
    const t = getDoc('testing').html;
    expect(t).toContain('<input type="checkbox">');
    expect(t).not.toContain('disabled');
  });

  it('makes GitHub-style heading ids', () => {
    expect(headingId('9. On a weekday')).toBe('9-on-a-weekday');
    expect(headingId('If something is wrong')).toBe('if-something-is-wrong');
  });

  it('returns null for an unknown page', () => {
    expect(getDoc('nope')).toBeNull();
  });
});
