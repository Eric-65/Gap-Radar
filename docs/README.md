---
description: Weekend fair value for tokenized stocks on Solana.
---

# Welcome to Gap Radar

Tokenized stocks such as TSLAx and NVDAx trade on Solana 24 hours a day, 7 days a week. The US stock market does not: it closes at 4 PM New York time on Friday and opens again at 9:30 AM on Monday.

While the market is closed, most trackers compare a tokenized stock with **Friday's closing price**. By Saturday that price is stale. A token that is 3% below Friday's close may be cheap, or the market may simply have moved, and the stale price can't tell you which.

**Gap Radar uses the live perpetual-futures (perp) price as fair value instead.** Perps on these stocks keep trading through the weekend with real money behind them, so their price is the market's live estimate of where the stock will open on Monday.

![The board against Friday's close (left) and against the live perp (right)](screenshots/board-stale.jpg)

## What you can do

* **Spot real mispricing.** The [board](use/board.md) flags tokens that are cheap or expensive against the perp, not against a stale close.
* **Buy the cheapest version.** The same stock is issued by several companies at slightly different prices. [Stock pages](use/stock-pages.md) highlight the cheapest, and [Buy via Jupiter](use/buy.md) takes you to a swap for the cheapest Solana version.
* **Check the track record.** The [Monday Scorecard](use/scorecard.md) shows how often the weekend price predicted Monday's open better than Friday's close.

## Links

* **Live app:** [gap-radar-phi.vercel.app](https://gap-radar-phi.vercel.app)
* **Code:** [github.com/eric-65/gap-radar](https://github.com/eric-65/gap-radar)
* **Data:** [CoinGecko API](https://www.coingecko.com/en/api)

{% hint style="warning" %}
Gap Radar is an information tool, not financial advice. Tokenized stocks carry issuer, liquidity and oracle risk. See [Limits and risks](how-it-works/limits-and-risks.md).
{% endhint %}
