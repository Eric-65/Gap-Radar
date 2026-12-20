# Gap Radar · Weekend Fair Value

**Tokenized stocks trade 24/7. Wall Street doesn’t.** Gap Radar shows what tokenized stocks on Solana (TSLAx, NVDAx and 20+ more) are really worth when the stock market is closed. It uses the live perpetual-futures price as fair value, not Friday’s stale close.

**▶ Live app: [gap-radar-phi.vercel.app](https://gap-radar-phi.vercel.app)** · Built on the [CoinGecko API](https://www.coingecko.com/en/api) for *Long Tail: A Solana Hackathon* (CoinGecko × Superteam), Trading & Financial Markets track.

**Jump to:** [Try it](#try-it-in-2-minutes-for-judges) · [The problem](#the-problem) · [How it works](#how-it-works) · [Roadmap](#roadmap) · [Run it locally](#run-it-locally) · [Docs](https://gap-radar-phi.vercel.app/docs) · [Test it yourself](https://gap-radar-phi.vercel.app/docs/testing)

![Gap Radar landing page](docs/screenshots/desktop-home.jpg)

---

## Try it in 2 minutes (for judges)

No wallet, login or install needed. Everything below is live data.

1. **Open the board:** [gap-radar-phi.vercel.app/board](https://gap-radar-phi.vercel.app/board). Each row is a tokenized stock with its token price, live perp price, last close, gap, funding and volume.
2. **Flip the switch.** Tap **“Stale Friday close”**, then **“Live perp fair value”**. Watch the rows re-sort and recolour, and read the line under the title: *“N of 25 signals change when you stop trusting Friday.”* That number is the product.
3. **Open any row**, e.g. [Tesla](https://gap-radar-phi.vercel.app/stock/tesla). You see every issuer’s version of the same stock with the **cheapest highlighted**, a chart with **weekends shaded pink**, perp venues with funding, and Solana pools.
4. **Tap “Buy via Jupiter”.** It forwards to a Jupiter swap for the cheapest Solana version (connect Phantom there; no need to complete a trade).
5. **Open the [Monday Scorecard](https://gap-radar-phi.vercel.app/scorecard).** Did the weekend price predict Monday’s open better than Friday’s close? The hit rate is the giant yellow number.
6. **Open the [Docs Map](https://gap-radar-phi.vercel.app/docs-map)** to see every CoinGecko endpoint and what it powers. Every data panel also links to its endpoint (“Powered by CoinGecko · /endpoint ↗”).

> **Best time to look:** Friday 4 PM to Monday 9:30 AM New York time (Fri 21:00 to Mon 14:30 UTC in winter, an hour earlier during US daylight saving). The board converts this window to your own time zone. During US market hours, tokens and perps track the stock closely, so most rows read “Fair”, which is correct. The board says so with a note.

---

## The problem

Tokenized stocks trade around the clock on Solana, but the underlying stocks only trade Monday to Friday, 9:30 AM–4:00 PM ET. From Friday’s close to Monday’s open, trackers compare the token with **Friday’s closing price**, which is stale by Saturday.

A token that is “4% below Friday’s close” might be perfectly fairly priced (the market moved), or badly mispriced. **The stale reference can’t tell the difference**, so traders act on false signals.

## The solution

Perpetual futures on these stocks also trade 24/7, with real leverage and funding behind them. [CoinGecko’s own research](https://www.coingecko.com/learn/tokenized-stock-perpetuals-price-discovery) shows tokenized-stock perps lead price discovery while the stock market is closed. Gap Radar turns that finding into a tool:

| Stale Friday close | Live perp fair value |
|---|---|
| ![Board against Friday's close: 22 of 25 tokens flagged underpriced](docs/screenshots/board-stale.jpg) | ![Board against live perps: all 25 tokens fair](docs/screenshots/board-live.jpg) |
| Same moment, same tokens: **22 of 25 flagged “underpriced”** | Against the live perp, **all 25 are fair**. Those were false signals. |

*Live board, 16 Dec 2026, after the US close.*

### What you can do with it

- **Spot real mispricing.** Green = cheap vs fair value, pink = rich. Only gaps of 0.5% or more against the perp are flagged.
- **Buy the cheapest version.** The same stock is issued by xStocks, Ondo, Robinhood and others at slightly different prices. Gap Radar highlights the cheapest and links straight to Jupiter for the Solana one.
- **Trust the call, or not.** Every Monday the Scorecard checks whether the weekend price beat Friday’s close at predicting the open, and keeps the record.

| Stock page | Weekend-shaded chart | Every issuer, cheapest highlighted |
|---|---|---|
| ![Tesla stock page](docs/screenshots/stock.jpg) | ![Chart with weekends shaded pink](docs/screenshots/stock-chart.jpg) | ![Issuer table with cheapest version highlighted](docs/screenshots/stock-issuers.jpg) |

| Monday Scorecard | Docs Map | Landing page |
|---|---|---|
| ![Monday scorecard hit rate](docs/screenshots/scorecard.jpg) | ![Docs map of every CoinGecko endpoint](docs/screenshots/docs-map.jpg) | ![Stacked feature cards](docs/screenshots/stack.jpg) |

### First results (live data)

- **Scorecard (15 Dec 2026):** across the last 10 weekends and the 8 most-traded tokenized stocks, the weekend price called Monday’s open better than Friday’s close **77% of the time (57 / 74)**. Average miss: **2.3%** for the weekend call vs **4.5%** for Friday’s close, roughly half the error.
- **Board (16 Dec 2026):** 25 of 25 tracked stocks have live perps (2–39 venues each). Against Friday’s close 22 were flagged underpriced; against the perp none were.

---

## How it works

| Term | Definition | Source |
|---|---|---|
| Token price | Aggregated tokenized-stock price | `/rwas/markets` |
| Perp fair value | Median price of matching perpetual tickers across venues | `/derivatives?rwa_ids=…` |
| Last close | Token price at the last 16:00 ET close, read from the hourly 7-day sparkline | `/rwas/markets?sparkline=true` |
| Gap vs perp | `token / perp − 1`. ≤ −0.5% is **underpriced**, ≥ +0.5% is **overpriced** | computed |
| Gap vs Friday | `token / last close − 1`, what stale trackers show | computed |

Perp tickers are matched to each stock by `rwa_id`, with a sanity check that drops any ticker more than 25% from the token price.

**Scorecard method.** Friday close = token price at 16:00 ET Friday. Monday open = token price at 10:00 ET Monday, 30 minutes into the session, when tokens track the stock. Weekend call = last token price before the open (09:00 ET Monday). CoinGecko exposes no perp price *history*, so past weekends are scored on the 24/7 token price; the live board uses perps. A “hit” means the weekend call landed closer to Monday’s open than Friday’s close did.

### How it uses Solana

Gap Radar tracks tokenized stocks issued on Solana (xStocks, Ondo and others). Each stock page finds every issuer’s Solana token by mint address, lists its Solana pools (Raydium, Meteora, Orca) via GeckoTerminal, and the **Buy via Jupiter** button opens a USDC swap into the cheapest Solana version. The board also lists the most active Solana pools for tokenized stocks using the Megafilter `rwa_stock` preset.

### CoinGecko endpoints used

All calls run **server-side** against `https://pro-api.coingecko.com/api/v3` with the `x-cg-pro-api-key` header and 30–60s caching. The key never reaches the browser.

| Endpoint | Powers |
|---|---|
| `GET /rwas/markets?asset_type=stock&sparkline=true` | Board rows: token price, volume, last close |
| `GET /derivatives?rwa_ids=…&contract_type=perpetual&per_page=250` | Live perp price per venue: the weekend fair value |
| `GET /derivatives/underlyings?underlying_type=rwa&rwa_ids=…` | Funding, open interest and perp volume per stock |
| `GET /rwas/{id}?tokenized_market_data=true&perps_market_data=true&tokens=true` | Stock page: every issuer’s token and Solana mint |
| `GET /rwas/{id}/tickers` | Per-issuer price, cheapest version |
| `GET /rwas/{id}/market_chart?days=14&interval=hourly` | Stock chart (weekends shaded) and Scorecard history |
| `GET /coins/{id}/market_chart` | The Solana token’s own price line |
| `GET /onchain/pools/megafilter?networks=solana&quote_token_preset=rwa_stock` | Most active Solana pools for tokenized stocks |
| `GET /onchain/networks/solana/tokens/{address}/pools` | Solana pools for the token you can buy |
| `GET /onchain/networks/solana/trending_pools` | Trending on Solana, for context |
| `GET /global/fear_and_greed_chart?days=7` | Fear & Greed on the board |
| `status.coingecko.com` + `/ping` | Live API status dot in the floating badge |

> Note: the derivatives tickers endpoint is `/derivatives` (not `/derivatives/tickers`). Both it and `/derivatives/underlyings` take the `rwa_ids` filter. Without a filter, `/derivatives` returns only 100 tickers, mostly crypto.

## Prior art

| Who | What they do | What Gap Radar adds |
|---|---|---|
| **PlumS** | Tracks tokenized stock prices against the last stock-market close | Live perp fair value instead of a stale close, so weekend gaps are real, not artefacts |
| Issuer dashboards (xStocks, Ondo, etc.) | Show their own token’s price and NAV | Every issuer side by side, cheapest highlighted, across Solana pools |
| Perp venues | Show perp price and funding for their own market | Perps aggregated across venues and set against the token, with funding |
| CoinGecko research | Showed tokenized-stock perps lead price discovery when markets are closed | Turns the finding into a live board and a weekly, scored Monday call |

---

## Roadmap

### ✅ Shipped (hackathon build, Dec 2026)
- Live board with the **Stale Friday close vs Live perp fair value** toggle, market-closed badge and countdown to the US open
- Stock pages: every issuer side by side with the cheapest highlighted, weekend-shaded chart, perp venues with funding, Solana pools
- **Buy via Jupiter** into the cheapest Solana version
- Monday Scorecard over the last 10 weekends, and the Docs Map
- Demo-data fallback, live CoinGecko status badge, weekend window shown in the viewer’s own time zone
- [Docs inside the app](https://gap-radar-phi.vercel.app/docs): user guide, method in depth, developer reference, glossary and a tickable test checklist. The same Markdown in [docs/](docs/README.md) also works with GitBook

### 🔜 Next
- **Score the real perp call.** Save the perp fair value every Monday at 09:00 ET, so new weekends are scored on the perp itself, not the 24/7 token price.
- **Gap alerts.** Pick a token and get a message when its gap against the perp passes your threshold.
- **US market holidays and early closes**, so long weekends get the right window and countdown.
- **Board controls:** your own threshold (default 0.5%), filter by issuer, hide thin markets.

### 🧭 Later
- **Better fair value:** weight perp venues by volume and open interest instead of a plain median, and add a funding-adjusted price.
- **Issuer spread history:** how far xStocks, Ondo and other versions of the same stock drift apart, and when.
- **Watchlist:** connect a Solana wallet (read-only) and see the gaps on the stocks you hold.
- **More 24/7 assets:** tokenized ETFs and indices as perps for them appear.
- **Open data:** a public JSON feed and an embeddable board widget.

Have an idea, or a token you want alerts for? [Open an issue](https://github.com/eric-65/gap-radar/issues).

---

## Run it locally

Requires Node.js 18.18+ (tested on 22).

```bash
git clone https://github.com/Eric-65/Gap-Radar.git
cd Gap-Radar
npm install
cp .env.example .env.local   # then set COINGECKO_API_KEY (optional: see below)
npm run dev                  # http://localhost:3000
```

**No API key?** The app still runs: it falls back to built-in demo data and labels every page “Demo data”. With a CoinGecko Pro key it shows live data.

| Variable | Required | Notes |
|---|---|---|
| `COINGECKO_API_KEY` | For live data | CoinGecko Pro key. **Server-side only**: never prefix with `NEXT_PUBLIC_` |
| `GAP_RADAR_DEMO` | No | `true` forces demo data |
| `NEXT_PUBLIC_SITE_URL` | No | Public URL for share cards (defaults to the Vercel production domain) |

Production build: `npm run build && npm start`. Unit tests: `npm test` (no API key needed). Hands-on checklist: [/docs/testing](https://gap-radar-phi.vercel.app/docs/testing) (source: [docs/testing.md](docs/testing.md)).

**Deploy to Vercel:** import the repo, add `COINGECKO_API_KEY` under Settings → Environment Variables (Production and Preview), and deploy. Turn on Web Analytics in the project to count visitors; Buy clicks show up as page views of `/go/{symbol}`.

### API routes

| Route | Returns |
|---|---|
| `/api/board` | All board rows with both gaps, market state |
| `/api/stock/{id or symbol}` | Issuers, chart, perp venues, Solana pools |
| `/api/scorecard` | Weekend-by-weekend results and hit rate |
| `/api/stats` · `/api/pools` · `/api/feargreed` · `/api/status` | Landing stats, Solana pools, sentiment, API status |

### Tech

- **Next.js 15 (App Router)**, JavaScript, plain CSS with design tokens, deployed on **Vercel**
- **Framer Motion** (page transitions, menu, animated board re-sort), **Recharts** (weekend-shaded chart), **Vercel Web Analytics**
- `next/font`: Instrument Serif, JetBrains Mono, Caveat Brush
- Scroll-driven animations (`animation-timeline: view()` with an IntersectionObserver fallback), sticky stacking cards that shift the page colour, number tickers, container queries, `clamp()` fluid type, dark mode, `prefers-reduced-motion`
- Mobile-first: designed at 390px wide

```
app/                 pages (/, /board, /stock/[id], /scorecard, /docs-map, /go/[id]) and /api/* route handlers
components/          Nav, Button, ImageSlot, BoardClient, PriceChart, StatusBadge, …
lib/coingecko.js     server-only CoinGecko client (key never leaves the server)
lib/data.js          joins endpoints into board rows, stock detail, scorecard
lib/gap.js           gap maths, signals, scoring, formatting
lib/market.js        US market clock, weekend window, countdown
lib/endpoints.js     endpoint catalog (feeds the Docs Map)
lib/demo.js          demo dataset
public/images/       photos and the share card
```

### Known limits

- US market holidays aren’t modelled; the weekend window is Fri 16:00 → Mon 09:30 ET.
- The historical Scorecard uses the 24/7 token price as the weekend call, because perp price history isn’t available from the API.

---

*Not financial advice. Tokenized stocks carry issuer, liquidity and oracle risk. Built on CoinGecko API · © 2026. Demo script: [DEMO_SCRIPT.md](DEMO_SCRIPT.md).*
