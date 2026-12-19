---
description: Everything about one stock, across issuers, venues and Solana pools.
---

# Stock pages

Open a stock page by tapping a row on the board, or go straight to it: [/stock/tesla](https://gap-radar-phi.vercel.app/stock/tesla). Ticker symbols work too, so `/stock/tsla` opens the same page.

![Tesla stock page](../screenshots/stock.jpg)

## The headline numbers

| Number | Meaning |
| --- | --- |
| **Token** | Current price of the tokenized stock |
| **Perp fair value** | Median perp price across venues |
| **Gap vs perp** | How far the token is from fair value. Green if cheap, pink if expensive |
| **Gap vs Fri close** | How far the token is from the last close: what a stale tracker would show |

The handwritten label on the banner sums it up: **Cheap vs perp**, **Rich vs perp** or **Fair Value**.

## Price, weekends shaded

The chart covers the last 14 days, hour by hour. Periods when the US market was closed for the weekend are shaded pink, so you can see how the token moved while the stock couldn't. Where the stock has a Solana token, its own price is drawn as a second line.

![Chart with weekends shaded](../screenshots/stock-chart.jpg)

## Every issuer's version

Several companies issue tokens for the same stock (for example xStocks, Ondo and Robinhood). This table lists each one with its issuer, price, gap against the perp and 24-hour volume. The cheapest is marked **Cheapest**, and tokens you can buy on Solana are marked **On Solana**.

Each issuer's price is the volume-weighted average of its markets. Markets that CoinGecko flags as stale or anomalous are left out.

![Issuer table with the cheapest version highlighted](../screenshots/stock-issuers.jpg)

## Perp venues and funding

Every exchange with a perp on this stock: its price, funding rate, open interest and 24-hour volume. The perp fair value at the top of the page is the median of these prices.

## Solana pools

Up to 8 Solana liquidity pools for the stock's Solana token, with the DEX, total value locked (TVL) and 24-hour volume.
