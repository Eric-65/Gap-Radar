import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../../', import.meta.url).pathname;
const files = (dir) =>
  readdirSync(join(ROOT, dir)).flatMap((f) => {
    const p = join(dir, f);
    return statSync(join(ROOT, p)).isDirectory() ? files(p) : /\.(m?js|jsx)$/.test(f) ? [p] : [];
  });
const source = [...files('app'), ...files('components'), ...files('lib')].map((p) => [p, readFileSync(join(ROOT, p), 'utf8')]);

describe('API key safety', () => {
  it('the CoinGecko client is server-only', () => {
    expect(readFileSync(join(ROOT, 'lib/coingecko.js'), 'utf8')).toMatch(/^import 'server-only';/);
    expect(readFileSync(join(ROOT, 'lib/data.js'), 'utf8')).toMatch(/^import 'server-only';/);
  });

  it('no client component imports the CoinGecko client or the data layer', () => {
    const offenders = source
      .filter(([, s]) => /^['"]use client['"]/m.test(s))
      .filter(([, s]) => /from ['"](@\/lib\/|\.\.?\/(lib\/)?)(coingecko|data)['"]/.test(s))
      .map(([p]) => p);
    expect(offenders).toEqual([]);
  });

  it('the key is only read from the environment, in one place', () => {
    const readers = source.filter(([, s]) => s.includes('COINGECKO_API_KEY')).map(([p]) => p);
    expect(readers.sort()).toEqual(['app/api/status/route.js', 'lib/coingecko.js']);
    // The status route may only report whether a key exists, never its value.
    const status = source.find(([p]) => p === 'app/api/status/route.js')[1];
    expect(status.match(/process\.env\.COINGECKO_API_KEY/g)).toHaveLength(1);
    expect(status).toContain('Boolean(process.env.COINGECKO_API_KEY)');
    expect(source.some(([, s]) => s.includes('NEXT_PUBLIC_COINGECKO'))).toBe(false);
  });

  it('.env files with secrets are git-ignored and .env.example is empty', () => {
    expect(readFileSync(join(ROOT, '.gitignore'), 'utf8')).toMatch(/^\.env\*/m);
    expect(readFileSync(join(ROOT, '.env.example'), 'utf8')).toMatch(/^COINGECKO_API_KEY=$/m);
  });
});
