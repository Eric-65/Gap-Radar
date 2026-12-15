# Gap Radar · Weekend Fair Value

**Tokenized stocks trade 24/7. Wall Street doesn’t.** Gap Radar uses the **live perpetual-futures price as weekend fair value** for tokenized stocks on Solana, flags the tokens that are truly mispriced, and every Monday scores whether the weekend price called the open.

Built for **Long Tail: A Solana Hackathon** (CoinGecko API × Superteam), Trading & Financial Markets track.

**Live app:** https://gap-radar-phi.vercel.app

<p>
  <img src="docs/screenshots/home.jpg" width="200" alt="Landing page hero">
  <img src="docs/screenshots/board.jpg" width="200" alt="Live board with the stale vs live toggle">
  <img src="docs/screenshots/stock.jpg" width="200" alt="Stock page with banner and price boxes">
  <img src="docs/screenshots/scorecard.jpg" width="200" alt="Monday scorecard hit rate">
</p>

---

## The problem

Tokenized stocks such as TSLAx and NVDAx trade around the clock on Solana, but the underlying stocks only trade Monday to Friday, 09:30–16:00 ET. From Friday’s close to Monday’s open, existing trackers compare the token with **Friday’s closing price**. By Saturday that price is stale. A token that is “3% above Friday’s close” might be perfectly fairly priced if news moved the market, or badly mispriced if nothing happened. The stale reference can’t tell the difference.

## The solution

Perpetual futures on these stocks also trade 24/7, with real leverage and funding behind them. CoinGecko’s own research shows tokenized-stock perps lead price discovery while the stock market is closed ([read it](https://www.coingecko.com/learn/tokenized-stock-perpetuals-price-discovery)). Gap Radar turns that finding into a product:

1. **Live Board:** every tokenized stock with token price, perp price, last close, % gap, funding and volume. One switch flips between **“Stale Friday close”** and **“Live perp fair value”**, and the board visibly re-sorts and recolours: green = underpriced vs fair value, pink = overpriced. It also shows how many signals change when you stop trusting Friday.
2. **Stock pages:** every issuer’s version of the same stock with the cheapest highlighted, perp venues with funding and open interest, a price chart with weekends shaded, Solana pools, and a **Buy via Jupiter** button (connect Phantom there).
3. **Monday Scorecard:** for each recent weekend, did the weekend price land closer to Monday’s open than Friday’s close did? The hit rate is the headline number.
4. **Docs Map:** every CoinGecko endpoint used, what it powers, and a docs link. Every data panel carries a “Powered by CoinGecko · endpoint ↗” link too.

#### First results (live data, 15 Dec 2026)

- **Scorecard:** across the last 10 weekends and 8 most-traded tokenized stocks, the weekend price called Monday’s open better than Friday’s close **77% of the time (57 / 74)**. Average miss: **2.3%** for the weekend call vs **4.5%** for Friday’s close.
- **Board:** 24 of 25 tracked stocks have live perps (2–39 venues each). On the same snapshot, the stale view flagged CRCL −6.8%, COIN −6.3%, SKHY −5.2% and ORCL +8.9%; against live perps every one sat within ±0.3%. Those are false signals the stale reference creates.

## How the gap is computed

| Term | Definition |
|---|---|
| Token price | Aggregated tokenized-stock price (`/rwas/markets`) |
| Perp fair value | Median price of matching perpetual tickers across venues (`/derivatives`) |
| Last close | Token price at the last 16:00 ET close, read from the hourly 7-day sparkline |
| Gap vs perp | `token / perp − 1`; ≤ −0.5% is **underpriced**, ≥ +0.5% is **overpriced** |
| Gap vs Friday | `token / last close − 1`: what stale trackers show |

**Scorecard method:** Friday close = token price at 16:00 ET Friday. Monday open = token price at 10:00 ET Monday, 30 minutes into the session, when tokens track the stock. Weekend call = last token price before the open (09:00 ET Monday). CoinGecko exposes no perp price *history*, so past weekends are scored on the 24/7 token price; the live board uses perps. A “hit” means the weekend call landed closer to the open than Friday’s close did.

---

## CoinGecko endpoints used

All calls run **server-side** against `https://pro-api.coingecko.com/api/v3` with the `x-cg-pro-api-key` header, cached 30–60s. Paths and params were verified against CoinGecko’s API reference at docs.coingecko.com and the official TypeScript SDK.

| Endpoint | Powers |
|---|---|
| `GET /rwas/markets?asset_type=stock&sparkline=true` | Board rows: token price, volume, last close |
| `GET /rwas/{id}?tokenized_market_data=true&perps_market_data=true&tokens=true` | Stock page: every issuer’s token and Solana mint |
| `GET /rwas/{id}/tickers` | Per-issuer price, cheapest version |
| `GET /rwas/{id}/market_chart?days=14&interval=hourly` | Stock chart (weekends shaded), scorecard history |
| `GET /derivatives/underlyings?underlying_type=rwa&rwa_ids=…` | Funding, open interest, perp volume per stock (the `rwa_ids` filter) |
| `GET /derivatives?rwa_ids=…&contract_type=perpetual` | Live perp price per venue: the weekend fair value |
| `GET /onchain/pools/megafilter?networks=solana&quote_token_preset=rwa_stock` | Most active Solana pools for tokenized stocks (Megafilter `rwa_stock` preset) |
| `GET /onchain/networks/solana/tokens/{address}/pools` | Solana pools for the token you can buy |
| `GET /onchain/networks/solana/trending_pools` | Trending on Solana, for context |
| `GET /coins/{id}/market_chart` | The Solana token’s own price line on the chart |
| `GET /global/fear_and_greed_chart?days=7` | Fear & Greed on the board |
| `status.coingecko.com` | Live API status dot in the floating badge |

> Note: the derivatives tickers endpoint is `/derivatives` (not `/derivatives/tickers`). Both it and `/derivatives/underlyings` take the `rwa_ids` filter; tickers are matched to each stock by `rwa_id`, with a price sanity check.

## Prior art

| Who | What they do | What Gap Radar adds |
|---|---|---|
| **PlumS** | Tracks tokenized stock prices against the last stock-market close | Live perp fair value instead of a stale close, so weekend gaps are real, not artefacts |
| Issuer dashboards (xStocks, Ondo, etc.) | Show their own token’s price and NAV | Every issuer side by side, cheapest highlighted, across Solana pools |
| Perp venues | Show perp price and funding for their own market | Perps aggregated across venues and set against the token, with funding |
| CoinGecko research | Showed tokenized-stock perps lead price discovery when markets are closed | Turns the finding into a live board and a weekly, scored Monday call |

---

## Tech

- **Next.js 15 (App Router)**, JavaScript, plain CSS with design tokens, deployed on **Vercel**
- **Framer Motion** (page transitions, menu, animated board re-sort), **Recharts** (weekend-shaded chart)
- `next/font`: Instrument Serif, JetBrains Mono, Caveat Brush
- Scroll-driven animations (`animation-timeline: view()` with an IntersectionObserver fallback), sticky stacking cards that shift the page colour, number tickers, container queries, `clamp()` fluid type, dark mode, `prefers-reduced-motion`
- **Demo-data fallback:** if the key is missing or any call fails, the app renders with built-in demo data and labels it “Demo data”

### Project layout

```
app/                 pages (/, /board, /stock/[id], /scorecard, /docs-map) and /api/* route handlers
components/          Nav, Button, ImageSlot, BoardClient, PriceChart, StatusBadge, …
lib/coingecko.js     server-only CoinGecko client (key never leaves the server)
lib/data.js          joins endpoints into board rows, stock detail, scorecard
lib/gap.js           gap maths, signals, scoring, formatting
lib/market.js        US market clock, weekend window, countdown
lib/endpoints.js     endpoint catalog (feeds the Docs Map)
lib/demo.js          demo dataset
public/images/       photos and the OG card
```

## Setup

```bash
git clone https://github.com/Eric-65/Gap-Radar.git
cd Gap-Radar
npm install
cp .env.example .env.local   # then set COINGECKO_API_KEY
npm run dev                  # http://localhost:3000
npm run build                # production build
```

| Variable | Required | Notes |
|---|---|---|
| `COINGECKO_API_KEY` | For live data | CoinGecko Pro key. **Server-side only**: never prefix with `NEXT_PUBLIC_` |
| `GAP_RADAR_DEMO` | No | `true` forces demo data |

**Vercel:** Project → Settings → Environment Variables → add `COINGECKO_API_KEY` for Production and Preview → redeploy.

### API routes

`/api/board` · `/api/stock/{id}` · `/api/scorecard` · `/api/stats` · `/api/pools` · `/api/feargreed` · `/api/status`

---

*Not financial advice. Tokenized stocks carry issuer, liquidity and oracle risk. Built on CoinGecko API · © 2026.*
