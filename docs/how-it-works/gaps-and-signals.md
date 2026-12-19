---
description: The two gaps Gap Radar computes, and when a token is flagged.
---

# Gaps and signals

## The two gaps

| Gap | Formula | Shown as |
| --- | --- | --- |
| **Gap vs perp** (fair gap) | token price ÷ perp fair value − 1 | Live perp fair value |
| **Gap vs Friday** (stale gap) | token price ÷ last close − 1 | Stale Friday close |

A negative gap means the token is cheaper than the reference. A positive gap means it's more expensive.

**Example.** A token trades at $98.00. The perp fair value is $98.20 and Friday's close was $102.00.

* Gap vs Friday = 98.00 ÷ 102.00 − 1 = **−3.9%**. Against Friday, it looks cheap.
* Gap vs perp = 98.00 ÷ 98.20 − 1 = **−0.2%**. Against the live market, it's fair. The stock's value moved over the weekend; the token didn't get cheap.

## Signals

| Signal | Rule |
| --- | --- |
| **Underpriced** | gap is −0.5% or lower |
| **Overpriced** | gap is +0.5% or higher |
| **Fair** | gap is between −0.5% and +0.5% |
| **No perp** | there's no perp fair value for this stock |

The 0.5% threshold leaves room for normal spreads and fees, so only meaningful gaps are flagged.

## False signals

A **false signal** is a stock whose signal against Friday's close differs from its signal against the perp. The board counts them in the line under its title: "*N* of 25 signals change when you stop trusting Friday."

## Sorting

The board sorts rows by the size of the gap, largest first, whichever way it points. Stocks with no gap go to the bottom.
