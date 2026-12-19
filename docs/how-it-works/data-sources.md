---
description: Every CoinGecko API endpoint behind Gap Radar.
---

# Data sources

All data comes from the [CoinGecko API](https://www.coingecko.com/en/api) (Pro), including its onchain (GeckoTerminal) endpoints. Calls run only on Gap Radar's server, so the API key never reaches your browser. Live prices are cached for 30 to 60 seconds; slower-moving data is cached longer (Fear & Greed for 5 minutes, Scorecard history for 30 minutes).

| Endpoint | Powers |
| --- | --- |
| `GET /rwas/markets?asset_type=stock&sparkline=true` | Board rows: token price, volume and last close |
| `GET /derivatives?rwa_ids=…&contract_type=perpetual&per_page=250` | Live perp prices per venue, which give the fair value |
| `GET /derivatives/underlyings?underlying_type=rwa&rwa_ids=…` | Funding, open interest and perp volume per stock |
| `GET /rwas/{id}?tokenized_market_data=true&perps_market_data=true&tokens=true` | Stock page: every issuer's token and its Solana address |
| `GET /rwas/{id}/tickers` | Each issuer's price, and the cheapest version |
| `GET /rwas/{id}/market_chart` | Stock chart and Scorecard history |
| `GET /coins/{id}/market_chart` | The Solana token's own price line |
| `GET /onchain/pools/megafilter?networks=solana&quote_token_preset=rwa_stock` | Most active Solana pools for tokenized stocks |
| `GET /onchain/networks/solana/tokens/{address}/pools` | Solana pools for a stock's token |
| `GET /onchain/networks/solana/trending_pools` | Trending on Solana |
| `GET /global/fear_and_greed_chart?days=7` | Fear & Greed |
| `status.coingecko.com` and `GET /ping` | The live API status badge |

Both `/derivatives` and `/derivatives/underlyings` accept the `rwa_ids` filter. Without it, `/derivatives` returns only 100 tickers, mostly crypto. Gap Radar asks for up to 250 tickers a page, sorted by volume, and reads up to 4 pages.

## Demo data

If the API can't be reached, or no API key is set, Gap Radar shows built-in demo data instead and labels the page **Demo data**, so the app always works.
