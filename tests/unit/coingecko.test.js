import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cg, hasKey, withFallback, CG_BASE } from '@/lib/coingecko';

beforeEach(() => {
  process.env.COINGECKO_API_KEY = 'test-key';
  delete process.env.GAP_RADAR_DEMO;
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe('cg', () => {
  it('calls the Pro API with the key in the x-cg-pro-api-key header', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{"ok":1}'));
    expect(await cg('/ping', { a: 1, empty: '', none: undefined })).toEqual({ ok: 1 });
    const [url, init] = fetch.mock.calls[0];
    expect(CG_BASE).toBe('https://pro-api.coingecko.com/api/v3');
    expect(String(url)).toBe(`${CG_BASE}/ping?a=1`);
    expect(init.headers['x-cg-pro-api-key']).toBe('test-key');
  });

  it('never puts the key in the URL', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
    await cg('/rwas/markets', { asset_type: 'stock' });
    expect(String(fetch.mock.calls[0][0])).not.toContain('test-key');
  });

  it('throws on an HTTP error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('no', { status: 429 }));
    await expect(cg('/ping')).rejects.toMatchObject({ status: 429 });
  });

  it('does not call the network without a key', async () => {
    delete process.env.COINGECKO_API_KEY;
    const fetch = vi.spyOn(globalThis, 'fetch');
    await expect(cg('/ping')).rejects.toThrow(/No COINGECKO_API_KEY/);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('hasKey', () => {
  it('is off without a key, or when demo mode is forced', () => {
    expect(hasKey()).toBe(true);
    process.env.GAP_RADAR_DEMO = 'true';
    expect(hasKey()).toBe(false);
    delete process.env.GAP_RADAR_DEMO;
    delete process.env.COINGECKO_API_KEY;
    expect(hasKey()).toBe(false);
  });
});

describe('withFallback', () => {
  it('tags live data', async () => {
    expect(await withFallback(async () => 1, () => 2)).toEqual({ source: 'live', data: 1 });
  });
  it('returns the fallback, tagged demo, on failure', async () => {
    const r = await withFallback(async () => { throw new Error('boom'); }, () => 2);
    expect(r).toMatchObject({ source: 'demo', data: 2, error: 'boom' });
  });
});
