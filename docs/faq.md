# FAQ

## Why do most rows say "Fair" right now?

The US market is probably open, or it's a weeknight. While the stock trades, tokens and perps both follow it closely, so gaps are small. Gap Radar matters most from Friday 4 PM to Monday 9:30 AM New York time. See [The weekend window](how-it-works/weekend-window.md).

## Does "Underpriced" mean I should buy?

No. It means the token is at least 0.5% below the live perp price right now. Gaps can persist or widen, and perps can be wrong. Gap Radar is not financial advice.

## Why use the perp and not the token's own weekend price?

The token *is* the thing you're judging, so it can't also be the yardstick. Perps are a separate market with leverage and funding behind them, and [CoinGecko's research](https://www.coingecko.com/learn/tokenized-stock-perpetuals-price-discovery) shows they lead price discovery while the stock market is closed.

## Why does the Scorecard use the token price, then?

CoinGecko's API provides the live perp price but not its history, so past weekends are scored with the token's 24/7 price. Scoring the perp directly is on the [roadmap](roadmap.md).

## Does Gap Radar hold my funds or connect to my wallet?

No. **Buy via Jupiter** only opens a Jupiter swap with the cheapest Solana token selected. You connect your wallet and confirm the trade on Jupiter.

## Which stocks are covered?

The 25 most-traded tokenized stocks on CoinGecko, refreshed continuously. The Scorecard uses the top 8.

## How fresh is the data?

Live prices are at most about a minute old. The status badge in the corner shows whether the CoinGecko API is working.

## What does "Demo data" mean?

The app couldn't reach live data, so it's showing a built-in sample. Numbers on a page marked **Demo data** are not real prices.

## Is it open source?

Yes: [github.com/eric-65/gap-radar](https://github.com/eric-65/gap-radar).
