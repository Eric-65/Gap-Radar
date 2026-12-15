// TEMPORARY diagnostic: shows how /derivatives tickers name tokenized stocks, so matching can be tuned.
// Returns only public market data. Remove before final submission.
import { cg, hasKey } from '@/lib/coingecko';
import { baseOf } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!hasKey()) return Response.json({ error: 'no key' });
  const markets = await cg('/rwas/markets', { asset_type: 'stock', order: 'volume_desc', per_page: 25 });
  const syms = new Set(markets.map((m) => m.symbol.toUpperCase()));
  const ids = new Set(markets.map((m) => m.id.toUpperCase()));
  const all = await cg('/derivatives', {}, { revalidate: 0 });
  const types = {};
  all.forEach((t) => (types[t.contract_type] = (types[t.contract_type] || 0) + 1));
  const hits = all
    .filter((t) => {
      const s = String(t.symbol || '').toUpperCase();
      const i = String(t.index_id || '').toUpperCase();
      return [...syms].some((x) => s.includes(x) || i.includes(x)) || ids.has(i);
    })
    .slice(0, 150)
    .map((t) => ({ market: t.market, symbol: t.symbol, index_id: t.index_id, base: baseOf(t.symbol), type: t.contract_type, price: t.price, index: t.index, funding: t.funding_rate }));
  return Response.json({ total: all.length, types, symbols: [...syms], sample: all.slice(0, 3), hits });
}
