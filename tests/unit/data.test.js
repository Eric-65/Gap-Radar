import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { nyParts } from '@/lib/market';

// Fake CoinGecko: every test sets `routes` to answer by path.
let routes = {};
vi.mock('@/lib/coingecko', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    cg: vi.fn(async (path, params) => {
      if (!actual.hasKey()) throw new Error('No COINGECKO_API_KEY configured'); // same guard as the real client
      const h = Object.entries(routes).find(([p]) => p === path)?.[1];
      if (!h) throw new Error(`unexpected call ${path}`);
      return typeof h === 'function' ? h(params) : h;
    }),
  };
});

const NOW = new Date('2026-12-20T17:00:00Z'); // Sunday, weekend window
const FRI_CLOSE = Date.parse('2026-12-18T21:00:00Z'); // Fri 16:00 ET

// Hourly 7-day sparkline ending at NOW; the price at Friday's close is 200, everything else 100.
function sparkline() {
  const n = 168;
  return Array.from({ length: n }, (_, i) => (NOW.getTime() - (n - 1 - i) * 3600e3 === FRI_CLOSE ? 200 : 100));
}

const market = (id, symbol, price) => ({
  id, symbol, name: id, image: null,
  tokenized_market_data: {
    current_price: price, total_volume: 1e6, last_updated: NOW.toISOString(),
    sparkline_in_7d: { price: sparkline() },
  },
});
const perp = (o) => ({ contract_type: 'perpetual', funding_rate: 0.01, open_interest: 1, volume_24h: 1, ...o });

async function load() {
  vi.resetModules(); // fresh in-memory cache for every test
  const data = await import('@/lib/data');
  const { cg } = await import('@/lib/coingecko');
  return { ...data, cg };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  process.env.COINGECKO_API_KEY = 'test-key';
  delete process.env.GAP_RADAR_DEMO;
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  routes = {
    '/rwas/markets': [market('tesla', 'tsla', 100), market('nvidia', 'nvda', 50)],
    '/derivatives/underlyings': [{ id: 'tesla', funding_rate: 0.01, open_interest: 5e6, total_volume: 9e6 }],
    '/derivatives': [
      perp({ market: 'A', symbol: 'TSLA-PERP', rwa_id: 'tesla', price: 99 }),
      perp({ market: 'B', symbol: 'TSLA-PERP', rwa_id: 'tesla', price: 101 }),
      perp({ market: 'C', symbol: 'TSLA-PERP', rwa_id: 'tesla', price: 150 }), // bad print, >25% off
      perp({ market: 'D', symbol: 'TSLAUSDT', price: 100 }), // no rwa_id: matched by symbol
      perp({ market: 'E', symbol: 'TSLA', price: 0.02 }), // same-ticker crypto coin: dropped by price check
      perp({ market: 'F', symbol: 'NVDA-PERP', rwa_id: 'nvidia', price: 400 }), // wrong price for nvidia
    ],
  };
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('getBoard', () => {
  it('matches perps by rwa_id or symbol, drops bad prices, and takes the median', async () => {
    const { getBoard } = await load();
    const b = await getBoard();
    expect(b.source).toBe('live');
    const tsla = b.rows.find((r) => r.id === 'tesla');
    expect(tsla.venues.map((v) => v.name).sort()).toEqual(['A', 'B', 'D']);
    expect(tsla.perpPrice).toBe(100);
    expect(tsla.fairGap).toBeCloseTo(0);
    expect(tsla.symbol).toBe('TSLA');
  });

  it('converts funding from percent to a fraction', async () => {
    const { getBoard } = await load();
    const tsla = (await getBoard()).rows.find((r) => r.id === 'tesla');
    expect(tsla.funding).toBeCloseTo(0.0001);
    expect(tsla.openInterest).toBe(5e6);
  });

  it("reads last close from the sparkline at Friday 16:00 ET", async () => {
    const { getBoard } = await load();
    const tsla = (await getBoard()).rows.find((r) => r.id === 'tesla');
    expect(tsla.lastClose).toBe(200);
    expect(tsla.staleGap).toBeCloseTo(-0.5);
  });

  it('leaves fair value empty when no perp matches', async () => {
    const { getBoard } = await load();
    const nvda = (await getBoard()).rows.find((r) => r.id === 'nvidia');
    expect(nvda.venues).toEqual([]);
    expect(nvda.perpPrice).toBeNull();
    expect(nvda.fairGap).toBeNull();
  });

  it('asks /derivatives for perps filtered by rwa_ids, 250 a page', async () => {
    const { getBoard, cg } = await load();
    await getBoard();
    const call = cg.mock.calls.find(([p]) => p === '/derivatives');
    expect(call[1]).toMatchObject({ rwa_ids: 'tesla,nvidia', contract_type: 'perpetual', per_page: 250, page: 1 });
  });

  it('reads further pages while they are full, up to 4', async () => {
    const full = Array.from({ length: 250 }, () => perp({ market: 'X', rwa_id: 'other', price: 1 }));
    routes['/derivatives'] = vi.fn(() => full);
    const { getBoard } = await load();
    await getBoard();
    expect(routes['/derivatives']).toHaveBeenCalledTimes(4);
  });

  it('falls back to labelled demo data when CoinGecko fails', async () => {
    routes['/rwas/markets'] = () => { throw new Error('HTTP 500'); };
    const { getBoard } = await load();
    const b = await getBoard();
    expect(b.source).toBe('demo');
    expect(b.rows.length).toBeGreaterThan(0);
    expect(b.error).toMatch(/500/);
  });

  it('uses demo data without calling the API when GAP_RADAR_DEMO=true', async () => {
    process.env.GAP_RADAR_DEMO = 'true';
    const { getBoard } = await load();
    expect((await getBoard()).source).toBe('demo');
  });
});

describe('getStock', () => {
  beforeEach(() => {
    routes['/rwas/tesla'] = {
      name: 'Tesla', symbol: 'tsla',
      tokens: [
        { id: 'tslax', symbol: 'tslax', issuer_details: { name: 'xStocks' }, platforms: { solana: 'MintX' } },
        { id: 'tslaon', symbol: 'tslaon', issuer_details: { name: 'Ondo' }, platforms: { solana: 'MintO' } },
      ],
    };
    routes['/rwas/tesla/tickers'] = {
      tickers: [
        { coin_id: 'tslax', converted_last: { usd: 100 }, converted_volume: { usd: 300 } },
        { coin_id: 'tslax', converted_last: { usd: 104 }, converted_volume: { usd: 100 } },
        { coin_id: 'tslaon', converted_last: { usd: 99 }, converted_volume: { usd: 50 } },
        { coin_id: 'tslaon', converted_last: { usd: 1 }, converted_volume: { usd: 1e9 }, is_stale: true },
      ],
    };
    routes['/rwas/tesla/market_chart'] = { tokenized_prices: [[NOW.getTime(), 100]] };
    routes['/onchain/networks/solana/tokens/MintX/pools'] = { data: [] };
    routes['/coins/tslax/market_chart'] = { prices: [] };
  });

  it('resolves a ticker symbol to the CoinGecko id', async () => {
    const { getStock } = await load();
    const s = await getStock('TSLA');
    expect(s.asset.id).toBe('tesla');
    expect(s.source).toBe('live');
  });

  it("prices each issuer by volume-weighted average, skipping stale markets", async () => {
    const { getStock } = await load();
    const { tokens } = (await getStock('tesla')).asset;
    expect(tokens.find((t) => t.id === 'tslax').price).toBeCloseTo((100 * 300 + 104 * 100) / 400);
    expect(tokens.find((t) => t.id === 'tslaon').price).toBe(99);
    expect(tokens.find((t) => t.id === 'tslaon').solanaMint).toBe('MintO');
  });

  it('still opens /stock/tesla on demo data', async () => {
    process.env.GAP_RADAR_DEMO = 'true';
    const { getStock } = await load();
    const s = await getStock('tesla');
    expect(s.source).toBe('demo');
    expect(s.asset.name).toBe('Tesla');
  });

  it('returns null for a stock it does not track', async () => {
    const { getStock } = await load();
    expect(await getStock('doesnotexist')).toBeNull();
  });
});

describe('getScorecard', () => {
  it('scores each of the last 10 weekends at Fri 16:00, Mon 09:00 and Mon 10:00 ET', async () => {
    // 100 until Monday 09:00 ET, then 102: the weekend call (102) matches the open (102).
    const series = [];
    for (let t = NOW.getTime() - 80 * 86400e3; t <= NOW.getTime(); t += 3600e3) {
      const p = nyParts(new Date(t));
      series.push([t, p.dow === 1 && p.h >= 9 ? 102 : 100]);
    }
    routes['/rwas/markets'] = [{ id: 'tesla', symbol: 'tsla' }];
    routes['/rwas/tesla/market_chart'] = { tokenized_prices: series };
    const { getScorecard } = await load();
    const s = await getScorecard();
    expect(s.source).toBe('live');
    expect(s.total).toBe(10);
    expect(s.hitRate).toBe(1);
    expect(s.rows[0]).toMatchObject({ symbol: 'TSLA', fridayClose: 100, weekendFair: 102, mondayOpen: 102, week: '2026-12-14' });
  });
});

describe('baseOf', () => {
  it.each([
    ['TSLA-USD', 'TSLA'], ['xyz:TSLA', 'TSLA'], ['TSLAUSDT', 'TSLA'], ['TSLA_PERP', 'TSLA'],
    ['NVDA/USDC', 'NVDA'], ['1000PEPEUSDT', 'PEPE'], ['aapl-perp', 'AAPL'],
  ])('%s → %s', async (sym, want) => {
    const { baseOf } = await load();
    expect(baseOf(sym)).toBe(want);
  });
});
