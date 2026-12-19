---
description: The live list of tokenized stocks, compared with fair value.
---

# Read the board

The board at [/board](https://gap-radar-phi.vercel.app/board) lists the 25 most-traded tokenized stocks and compares each token's price with a reference price. You choose the reference with the switch at the top.

## The switch

| Setting | Compares the token with | Use it to |
| --- | --- | --- |
| **Stale Friday close** | The token's price at the last 4 PM New York close | See what most trackers show |
| **Live perp fair value** | The live perpetual-futures price for the same stock | See which tokens are really mispriced |

When you flip it, the rows re-sort so the biggest gaps come first, and change colour. The line under the title counts how many tokens get a different signal from one setting to the other. Those are the false signals the stale price was giving you.

| Stale Friday close | Live perp fair value |
| --- | --- |
| ![Board in stale mode](../screenshots/board-stale.jpg) | ![Board in live mode](../screenshots/board-live.jpg) |

## Colours and labels

* **Green, ▼ Underpriced:** the token is at least 0.5% *below* the reference.
* **Pink, ▲ Overpriced:** the token is at least 0.5% *above* the reference.
* **Fair:** the token is within 0.5% of the reference.
* **No perp:** no matching perp was found, so there's no live fair value.

The counters above the list (Underpriced, Overpriced, Fair) update with the switch.

## What each row shows

| Field | Meaning |
| --- | --- |
| **Token** | Current price of the tokenized stock |
| **Perp** | Median price of the stock's perps across venues |
| **Fri close** | Token price at the last 4 PM New York close |
| **Funding** | Perp funding rate. Positive means longs pay shorts, which usually means more traders are positioned for a rise |
| **Vol 24h** | Token trading volume over 24 hours |
| **Perp OI** | Open interest: the total value of open perp positions |

Tap a row to open its [stock page](stock-pages.md).

## Market status

The badge at the top shows **Market open**, **After hours** or **Market closed · weekend**, with a countdown to the next US open. On weekdays a note explains that gaps are small while the market is open, and shows the weekend window in your own time zone. See [The weekend window](../how-it-works/weekend-window.md).

## Below the list

* **Where tokenized stocks trade on Solana:** the most active Solana pools for tokenized stocks.
* **Trending on Solana:** the pools trending on Solana right now, for context.
* **Fear & Greed:** the crypto market's mood over the last 7 days.

Each panel ends with a **Powered by CoinGecko** link to the API endpoint it uses.
