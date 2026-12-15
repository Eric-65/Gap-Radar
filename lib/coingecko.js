import 'server-only';

// All CoinGecko traffic goes through here. The key never leaves the server.
export const CG_BASE = 'https://pro-api.coingecko.com/api/v3';
export const DEFAULT_REVALIDATE = 60; // seconds (brief asks for 30–60s caching)

export function hasKey() {
  return Boolean(process.env.COINGECKO_API_KEY) && process.env.GAP_RADAR_DEMO !== 'true';
}

export class CGError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/**
 * GET a CoinGecko Pro endpoint.
 * @param {string} path e.g. '/rwas/markets'
 * @param {Record<string, string|number|boolean|undefined>} params
 * @param {{revalidate?: number}} opts
 */
export async function cg(path, params = {}, { revalidate = DEFAULT_REVALIDATE } = {}) {
  if (!hasKey()) throw new CGError('No COINGECKO_API_KEY configured', 0);
  const url = new URL(CG_BASE + path);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  const res = await fetch(url, {
    headers: { accept: 'application/json', 'x-cg-pro-api-key': process.env.COINGECKO_API_KEY },
    next: { revalidate },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new CGError(`CoinGecko ${path} → HTTP ${res.status}`, res.status);
  return res.json();
}

/** Run fn; on any failure return fallback() and tag the source. */
export async function withFallback(fn, fallback) {
  try {
    const data = await fn();
    return { source: 'live', data };
  } catch (err) {
    if (process.env.NODE_ENV !== 'production' || hasKey()) {
      console.warn('[gap-radar] falling back to demo data:', err.message);
    }
    return { source: 'demo', data: fallback(), error: hasKey() ? err.message : 'demo mode' };
  }
}
