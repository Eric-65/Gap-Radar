// TEMPORARY diagnostic: shows how /derivatives tickers name tokenized stocks, so matching can be tuned.
// Returns only public market data. Remove before final submission.
import { cg, hasKey } from '@/lib/coingecko';
import { baseOf, perpTickers } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!hasKey()) return Response.json({ error: 'no key' });
  const markets = await cg('/rwas/markets', { asset_type: 'stock', order: 'volume_desc', per_page: 25 });
  const all = await perpTickers(markets.map((m) => m.id));
  const byRwa = {};
  all.forEach((t) => (byRwa[t.rwa_id || 'null'] = (byRwa[t.rwa_id || 'null'] || 0) + 1));
  const hits = all.slice(0, 60).map((t) => ({ market: t.market, symbol: t.symbol, rwa_id: t.rwa_id, index_id: t.index_id, base: baseOf(t.symbol), price: t.price, funding: t.funding_rate }));
  return Response.json({ total: all.length, byRwa, ids: markets.map((m) => m.id), hits });
}
