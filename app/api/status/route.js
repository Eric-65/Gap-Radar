// CoinGecko API status pill. status.coingecko.com is a hosted status page; we try the
// common Statuspage JSON endpoint and degrade to "unknown" (never break the UI).
import { cg, hasKey } from '@/lib/coingecko';

export const revalidate = 120;
const STATUS_PAGE = 'https://status.coingecko.com/';

export async function GET() {
  let indicator = 'unknown';
  let description = 'Status unavailable';
  try {
    const r = await fetch(STATUS_PAGE + 'api/v2/status.json', { next: { revalidate: 120 }, signal: AbortSignal.timeout(5000) });
    if (r.ok) {
      const j = await r.json();
      indicator = j?.status?.indicator ?? 'unknown'; // none | minor | major | critical
      description = j?.status?.description ?? description;
    }
  } catch {}
  // Fallback: if the status page isn't machine-readable, ping the API itself with our key.
  if (indicator === 'unknown' && hasKey()) {
    try {
      await cg('/ping', {}, { revalidate: 120 });
      indicator = 'none';
    } catch {
      indicator = 'major';
      description = 'CoinGecko API not responding';
    }
  }
  const ok = indicator === 'none';
  return Response.json(
    { ok, indicator, description: ok ? 'All systems operational' : description, url: STATUS_PAGE, keyConfigured: Boolean(process.env.COINGECKO_API_KEY) },
    { headers: { 'Cache-Control': 's-maxage=120' } },
  );
}
