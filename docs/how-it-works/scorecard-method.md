---
description: Exactly how each weekend is scored as a hit or a miss.
---

# How the Scorecard is scored

For each of the **8 most-traded tokenized stocks** and each of the **last 10 weekends**, Gap Radar takes three prices from the token's hourly history.

| Price | Time (New York) | Why |
| --- | --- | --- |
| **Friday close** | Friday 4:00 PM | What stale trackers use all weekend |
| **Weekend call** | Monday 9:00 AM | The last weekend price before the open |
| **Monday open** | Monday 10:00 AM | 30 minutes into the session, once the token tracks the trading stock |

## Hit or miss

* **Miss of Friday's close** = |Monday open − Friday close| ÷ Friday close
* **Miss of the weekend call** = |Monday open − weekend call| ÷ Friday close

It's a **hit** when the weekend call misses by less than Friday's close does.

* **Hit rate** = hits ÷ stock-weekends scored
* **Average miss** = the average of each miss across all stock-weekends

## Why the token price, not the perp

CoinGecko's API gives the live perp price but not its history. So past weekends are scored with the 24/7 **token** price as the weekend call, while the live board uses perps. This tests the same idea: that weekend trading predicts Monday better than Friday's close does.

Scoring the perp itself, by saving its price every Monday at 9:00 AM New York time, is on the [roadmap](../roadmap.md).

## Example

| Friday close | Weekend call | Monday open | Result |
| --- | --- | --- | --- |
| $100.00 | $96.00 | $95.00 | **Hit.** The weekend call missed by 1%, Friday's close by 5% |
| $100.00 | $103.00 | $99.50 | **Miss.** The weekend call missed by 3.5%, Friday's close by 0.5% |
