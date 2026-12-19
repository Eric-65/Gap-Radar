---
description: Why the live perp price is a better weekend reference than Friday's close.
---

# Fair value

## The problem with Friday's close

A tokenized stock is a token that tracks a real share, such as Tesla. On weekdays, arbitrage keeps the token close to the share price. From Friday 4 PM to Monday 9:30 AM New York time the share can't trade, but the token can. News still happens over the weekend, so the price the stock *will* open at on Monday drifts away from Friday's close.

Comparing a token with Friday's close during that time mixes two things:

* real mispricing of the token, which you might want to trade on, and
* honest movement in what the stock is worth, which is not mispricing at all.

## Why perps

Perpetual futures (perps) on stocks such as TSLA and NVDA trade around the clock on crypto exchanges. Traders put real money and leverage behind them, and funding payments pull them towards where traders think the stock is heading. So during the weekend, the perp price is the market's live estimate of Monday's open.

[CoinGecko's research](https://www.coingecko.com/learn/tokenized-stock-perpetuals-price-discovery) found that tokenized-stock perps lead price discovery while the stock market is closed. Gap Radar builds on that finding.

## How Gap Radar sets fair value

1. It fetches every perpetual contract linked to each stock through the CoinGecko API, using the stock's `rwa_id`.
2. It drops any perp whose price is more than 25% away from the token's price. That catches mismatched or broken markets.
3. The **perp fair value** is the **median** price of the perps that remain. The median stops a single odd venue from pulling the value.

Funding, open interest and perp volume for each stock come from CoinGecko's derivatives underlyings data.

## Last close

The **last close** is the token's price at the most recent 4 PM New York close on a weekday. Gap Radar reads it from the token's hourly price history over the last 7 days.
