---
description: Gap Radar's own JSON endpoints.
---

# API routes

Gap Radar serves its data as JSON from these routes. They call CoinGecko on the server, so you can read them without an API key.

Base URL: `https://gap-radar-phi.vercel.app`

| Route | Returns | Cached for |
| --- | --- | --- |
| `GET /api/board` | All board rows with both gaps, plus the market state | 30 s |
| `GET /api/stock/{id}` | One stock: issuers, chart, perp venues and Solana pools. `{id}` can be a CoinGecko id (`tesla`) or a symbol (`tsla`) | 30 s |
| `GET /api/scorecard` | Every scored stock-weekend, the hit rate and average misses | 10 min |
| `GET /api/stats` | Headline numbers: live gaps, tokens tracked, hit rate | 60 s |
| `GET /api/pools` | Solana pools for tokenized stocks, and trending Solana pools | 60 s |
| `GET /api/feargreed` | Fear & Greed for the last 7 days | 5 min |
| `GET /api/status` | CoinGecko API status, and whether a key is configured | 2 min |

Every response that carries market data includes `"source": "live"` or `"source": "demo"`.

## Example: one board row (shortened)

```json
{
  "id": "tesla",
  "symbol": "TSLA",
  "tokenPrice": 98.0,
  "perpPrice": 98.2,
  "lastClose": 102.0,
  "staleGap": -0.0392,
  "fairGap": -0.0020,
  "funding": 0.0001,
  "openInterest": 12500000,
  "volume24h": 3400000
}
```

Gaps and funding are fractions: `-0.0392` means −3.92%. The values above are an illustration, not live data.

{% hint style="info" %}
These routes are for the app itself and may change. Please cache responses and don't poll faster than every 30 seconds.
{% endhint %}
