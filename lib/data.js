import 'server-only';
import { cg, withFallback, hasKey } from './coingecko';
import { demoAssets, demoChart, demoPools, demoScorecard, demoFearGreed } from './demo';
import { withGaps, scoreWeekends } from './gap';
import { marketState, nyParts, nyTime } from './market';

// In-memory memo on top of Next's fetch cache: /derivatives is large (>2MB) and
// would otherwise skip the data cache and hit the API on every request.
const memo = new Map();
async function cached(key, ttlMs, fn) {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.t < ttlMs) return hit.v;
  const v = await fn();
  memo.set(key, { t: Date.now(), v });
  return v;
}

const num = (x) => (x == null || x === '' ? null : Number(x));
// CoinGecko reports funding_rate in percent (0.01 = 0.01%); the UI formats fractions.
const pctToFrac = (x) => (x == null || x === '' ? null : Number(x) / 100);
const median = (xs) => {
  const s = xs.filter(Number.isFinite).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** Most recent regular-session close (16:00 NY) strictly before `now`. */
export function lastCloseTime(now = new Date()) {
  const p = nyParts(now);
  for (let i = 0; i < 8; i++) {
    const base = new Date(Date.UTC(p.y, p.m - 1, p.d - i, 12));
    const dow = base.getUTCDay();
    if (dow === 0 || dow === 6) continue;
    const t = nyTime(base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate(), 16, 0);
    if (t < now) return t;
  }
  return null;
}

/** Value in a [ts, value][] series closest to (and not after) ts. */
function valueAt(series, ts) {
  let best = null;
  for (const [t, v] of series) {
    if (t <= ts) best = v;
    else break;
  }
  return best;
}

// ---------- raw endpoint wrappers ----------

/** /derivatives filtered by rwa_ids: perpetual tickers on tokenized-stock underlyings (paged, up to 1,000). */
export async function perpTickers(rwaIds = []) {
  const key = 'derivatives:' + rwaIds.join(',');
  return cached(key, 60e3, async () => {
    const base = { contract_type: 'perpetual', per_page: 250, order: 'volume_desc' };
    if (rwaIds.length) base.rwa_ids = rwaIds.join(',');
    const out = [];
    for (let page = 1; page <= 4; page++) {
      const batch = await cg('/derivatives', { ...base, page }, { revalidate: 0 }).catch((e) => {
        if (page === 1) throw e;
        return [];
      });
      out.push(...batch);
      if (batch.length < 250) break;
    }
    return out.filter((t) => /perp/i.test(t.contract_type || ''));
  });
}

/** Base ticker of a derivatives symbol: "xyz:TSLA" / "TSLA-USD" / "TSLAUSDT" / "TSLA_PERP" -> "TSLA". */
export function baseOf(sym) {
  let b = String(sym || '').toUpperCase().replace(/^.*:/, '').split(/[-_/ ]/)[0];
  b = b.replace(/(USDT|USDC|USDE|USDH|USD|PERP)+$/, '');
  return b.replace(/^1000(?=[A-Z])/, '');
}

function matchPerps(tickers, asset) {
  const sym = asset.symbol.toUpperCase();
  const id = asset.id.toUpperCase();
  const ref = asset.tokenPrice;
  return tickers.filter((t) => {
    if (t.rwa_id) return t.rwa_id.toUpperCase() === id && priceOk(t, ref);
    const idx = String(t.index_id || '').toUpperCase().replace(/^.*:/, '');
    const base = baseOf(t.symbol);
    const named = idx === sym || idx === id || base === sym || base === sym + 'X' || idx === sym + 'X';
    return named && priceOk(t, ref);
  });
}

// Sanity: a perp on this stock trades within 25% of the token. Filters same-ticker crypto coins and bad prints.
function priceOk(t, ref) {
  const p = Number(t.price);
  return Number.isFinite(p) && p > 0 && (!ref || Math.abs(p / ref - 1) < 0.25);
}

// ---------- board ----------

export async function getBoard() {
  const res = await withFallback(async () => {
    const markets = await cg('/rwas/markets', {
      asset_type: 'stock',
      order: 'volume_desc',
      per_page: 25,
      sparkline: true,
    });
    const ids = markets.map((m) => m.id);
    const [underlyings, tickers] = await Promise.all([
      cg('/derivatives/underlyings', {
        underlying_type: 'rwa',
        rwa_ids: ids.join(','),
        per_page: 250,
      }).catch(() => []),
      perpTickers(ids).catch(() => []),
    ]);
    const uById = Object.fromEntries(underlyings.map((u) => [u.id, u]));
    const now = new Date();
    const closeT = lastCloseTime(now);

    return markets.map((m) => {
      const tm = m.tokenized_market_data || {};
      const u = uById[m.id];
      const venues = matchPerps(tickers, { id: m.id, symbol: m.symbol || '', tokenPrice: num(tm.current_price) }).map((t) => ({
        name: t.market,
        symbol: t.symbol,
        price: num(t.price),
        funding: pctToFrac(t.funding_rate),
        openInterest: num(t.open_interest),
        volume24h: num(t.volume_24h),
      }));
      // Sparkline is hourly over 7d, ending at last_updated.
      const spark = tm.sparkline_in_7d?.price || [];
      const end = tm.last_updated ? Date.parse(tm.last_updated) : now.getTime();
      const series = spark.map((p, i) => [end - (spark.length - 1 - i) * 3600e3, p]);
      const lastClose = closeT ? valueAt(series, closeT.getTime()) : null;
      return {
        id: m.id,
        symbol: m.symbol?.toUpperCase(),
        name: m.name,
        image: m.image,
        tokenPrice: num(tm.current_price),
        perpPrice: median(venues.map((v) => v.price)),
        lastClose,
        funding: u ? pctToFrac(u.funding_rate) : median(venues.map((v) => v.funding)),
        openInterest: u ? num(u.open_interest) : null,
        volume24h: num(tm.total_volume),
        perpVolume24h: u ? num(u.total_volume) : null,
        venues,
        spark: spark.length ? spark : null,
      };
    });
  }, demoAssets);

  const rows = res.data.map(withGaps);
  return { source: res.source, error: res.error, updatedAt: Date.now(), market: marketState(), rows };
}

// ---------- stock detail ----------

export async function getStock(id) {
  const board = await getBoard();
  const want = String(id).toLowerCase();
  const base = board.rows.find((r) => r.id === want) || board.rows.find((r) => r.symbol?.toLowerCase() === want) ||
    board.rows.find((r) => r.name?.toLowerCase() === want) || null;
  // Unknown stock: say so (404) rather than showing another stock's numbers.
  if (!base) return null;
  id = base.id;

  const detail = await withFallback(async () => {
    const [rwa, tick, chart] = await Promise.all([
      cg(`/rwas/${encodeURIComponent(id)}`, {
        tokenized_market_data: true,
        perps_market_data: true,
        tokens: true,
      }),
      cg(`/rwas/${encodeURIComponent(id)}/tickers`, { order: 'volume_desc' }).catch(() => ({ tickers: [] })),
      cg(`/rwas/${encodeURIComponent(id)}/market_chart`, { days: 14, interval: 'hourly' }).catch(
        () => null,
      ),
    ]);

    // Price per issuer token: volume-weighted average of its tickers.
    const agg = {};
    for (const t of tick.tickers || []) {
      if (t.is_stale || t.is_anomaly) continue;
      const p = t.converted_last?.usd;
      const v = t.converted_volume?.usd || 0;
      if (!Number.isFinite(p)) continue;
      const a = (agg[t.coin_id] ||= { pv: 0, v: 0, n: 0, sum: 0 });
      a.pv += p * v;
      a.v += v;
      a.n += 1;
      a.sum += p;
    }
    const tokens = (rwa.tokens || []).map((tk) => {
      const a = agg[tk.id];
      return {
        id: tk.id,
        symbol: tk.symbol?.toUpperCase(),
        name: tk.name,
        issuer: tk.issuer_details?.name || '—',
        price: a ? (a.v > 0 ? a.pv / a.v : a.sum / a.n) : null,
        volume24h: a?.v ?? null,
        perpVolume24h: tk.perps_market_data?.volume_24h ?? null,
        solanaMint: tk.platforms?.solana || null,
      };
    });

    const sol = tokens.find((t) => t.solanaMint);
    const [pools, coinChart] = await Promise.all([
      sol ? getSolanaPools(sol.solanaMint) : Promise.resolve([]),
      sol
        ? cg(`/coins/${encodeURIComponent(sol.id)}/market_chart`, { vs_currency: 'usd', days: 14, interval: 'hourly' })
            .then((r) => r.prices)
            .catch(() => null)
        : Promise.resolve(null),
    ]);

    return {
      name: rwa.name,
      symbol: rwa.symbol?.toUpperCase(),
      image: rwa.image?.large,
      tokens,
      chart: chart?.tokenized_prices || [],
      solanaChart: coinChart,
      pools,
      perpsMarket: rwa.perps_market_data || null,
    };
  }, () => {
    const a = base;
    return {
      name: a.name,
      symbol: a.symbol,
      image: null,
      tokens: a.tokens || [],
      chart: demoChart(a),
      solanaChart: null,
      pools: demoPools(a),
      perpsMarket: null,
    };
  });

  const asset = base;
  return {
    source: board.source === 'live' && detail.source === 'live' ? 'live' : 'demo',
    market: board.market,
    asset: { ...asset, ...detail.data, venues: asset.venues || [] },
  };
}

async function getSolanaPools(mint) {
  const r = await cg(`/onchain/networks/solana/tokens/${encodeURIComponent(mint)}/pools`, { include: 'dex', page: 1 });
  return (r.data || []).slice(0, 8).map((p) => ({
    address: p.attributes.address,
    name: p.attributes.name,
    dex: p.relationships?.dex?.data?.id || '—',
    reserveUsd: num(p.attributes.reserve_in_usd),
    volume24h: num(p.attributes.volume_usd?.h24),
    priceUsd: num(p.attributes.base_token_price_usd),
  }));
}

// ---------- onchain discovery ----------

/** Megafilter rwa_stock preset on Solana: where tokenized stocks actually trade onchain. */
export async function getRwaPools() {
  return withFallback(async () => {
    const r = await cg('/onchain/pools/megafilter', {
      networks: 'solana',
      quote_token_preset: 'rwa_stock',
      sort: 'h24_volume_usd_desc',
      include: 'dex',
    });
    return (r.data || []).slice(0, 12).map((p) => ({
      address: p.attributes.address,
      name: p.attributes.name,
      dex: p.relationships?.dex?.data?.id || '—',
      reserveUsd: num(p.attributes.reserve_in_usd),
      volume24h: num(p.attributes.volume_usd?.h24),
    }));
  }, () => demoPools(demoAssets()[0]));
}

export async function getTrendingSolana() {
  return withFallback(async () => {
    const r = await cg('/onchain/networks/solana/trending_pools', { duration: '24h', include: 'dex' });
    return (r.data || []).slice(0, 10).map((p) => ({
      address: p.attributes.address,
      name: p.attributes.name,
      dex: p.relationships?.dex?.data?.id || '—',
      volume24h: num(p.attributes.volume_usd?.h24),
      change24h: num(p.attributes.price_change_percentage?.h24),
    }));
  }, () => demoPools(demoAssets()[1]));
}

export async function getFearGreed() {
  return withFallback(async () => {
    const r = await cg('/global/fear_and_greed_chart', { days: '7' }, { revalidate: 300 });
    const last = r.fear_and_greed?.at(-1);
    if (!last) throw new Error('empty fear & greed');
    return { value: Number(last[1]), sentiment: String(last[2]), series: r.fear_and_greed };
  }, demoFearGreed);
}

// ---------- Monday scorecard ----------

/**
 * For each of the last ~10 weekends: Friday 16:00 ET close, the last weekend price
 * before Monday's open (the 24/7 market's fair-value call), and Monday's price
 * 30 minutes into the session. CoinGecko exposes no perp price history, so the
 * historical weekend call uses the tokenized 24/7 price; the live board uses perps.
 */
export async function getScorecard() {
  const res = await withFallback(async () => {
    const markets = await cg('/rwas/markets', { asset_type: 'stock', order: 'volume_desc', per_page: 8 });
    const charts = await Promise.all(
      markets.map((m) =>
        cg(`/rwas/${encodeURIComponent(m.id)}/market_chart`, { days: 75, interval: 'hourly' }, { revalidate: 1800 })
          .then((c) => ({ m, series: c.tokenized_prices || [] }))
          .catch(() => ({ m, series: [] })),
      ),
    );
    const rows = [];
    const now = new Date();
    for (let w = 0; w < 10; w++) {
      const p = nyParts(now);
      // Monday of week w back
      const ref = new Date(Date.UTC(p.y, p.m - 1, p.d - 7 * w, 12));
      const mon = new Date(ref);
      mon.setUTCDate(ref.getUTCDate() - ((ref.getUTCDay() + 6) % 7));
      const fri = new Date(mon);
      fri.setUTCDate(mon.getUTCDate() - 3);
      const Y = (d) => [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
      const tClose = nyTime(...Y(fri), 16, 0).getTime();
      const tWeekend = nyTime(...Y(mon), 9, 0).getTime();
      const tOpen = nyTime(...Y(mon), 10, 0).getTime();
      if (tOpen > now.getTime()) continue;
      for (const { m, series } of charts) {
        if (!series.length || series[0][0] > tClose) continue;
        rows.push({
          week: mon.toISOString().slice(0, 10),
          symbol: m.symbol?.toUpperCase(),
          fridayClose: valueAt(series, tClose),
          weekendFair: valueAt(series, tWeekend),
          mondayOpen: valueAt(series, tOpen),
        });
      }
    }
    if (!rows.length) throw new Error('no scorecard history');
    return rows;
  }, demoScorecard);
  return { source: res.source, ...scoreWeekends(res.data) };
}

export async function getStats() {
  const [board, score] = await Promise.all([getBoard(), getScorecard()]);
  const live = board.rows.filter((r) => r.fairGap != null);
  return {
    source: board.source,
    liveGaps: live.filter((r) => Math.abs(r.fairGap) >= 0.005).length,
    tokensTracked: board.rows.length,
    hitRate: score.hitRate,
    weekendsScored: score.total,
  };
}

export { hasKey };
