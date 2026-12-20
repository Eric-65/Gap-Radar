---
description: How the code is organised.
---

# Architecture

Gap Radar is a **Next.js 15** app (App Router, JavaScript) deployed on **Vercel**.

```
app/                 pages and /api/* route handlers
  page.js            landing page
  board/             the board
  stock/[id]/        stock pages
  scorecard/         Monday Scorecard
  docs-map/          endpoint map
  docs/              these docs, rendered from /docs/*.md
  go/[id]/           Buy redirect to Jupiter (counted as a page view)
  api/               JSON routes
components/          Nav, BoardClient, PriceChart, StatusBadge, LocalWindow, ...
lib/coingecko.js     server-only CoinGecko client
lib/data.js          joins endpoints into board rows, stock detail and the Scorecard
lib/gap.js           gap maths, signals, scoring and formatting
lib/market.js        US market clock, weekend window and countdown
lib/endpoints.js     endpoint catalogue that feeds the Docs Map
lib/demo.js          demo dataset
lib/docs.js          renders /docs Markdown (sidebar from SUMMARY.md)
tests/unit/          Vitest unit tests (npm test)
```

## Data flow

1. **`lib/coingecko.js`** is the only file that talks to CoinGecko. It's marked `server-only`, reads `COINGECKO_API_KEY` from the environment, sends it in the `x-cg-pro-api-key` header and times out after 12 seconds. `withFallback` returns demo data if a call fails.
2. **`lib/data.js`** combines several endpoints into one view. For the board it fetches the top 25 tokenized stocks, their derivatives underlyings and every perp ticker filtered by `rwa_ids`, then matches perps to each stock and takes the median price.
3. **`lib/gap.js`** adds the stale and fair gaps and classifies signals. It runs on the server and in the browser, so flipping the board's switch needs no new request.
4. **Pages** are rendered on the server and refreshed in the background (incremental static regeneration) every 60 seconds or so; the Scorecard every 30 minutes.

## Front end

* Plain CSS with design tokens in `app/globals.css`
* Framer Motion for page transitions, the menu and the board's animated re-sort
* Recharts for the weekend-shaded price chart
* `next/font` for Instrument Serif, JetBrains Mono and Caveat Brush
* Vercel Web Analytics
