---
description: What Gap Radar doesn't do, and the risks of tokenized stocks.
---

# Limits and risks

## Known limits

* **US market holidays and early closes aren't handled.** The weekend window is always Friday 4:00 PM to Monday 9:30 AM New York time.
* **The historical Scorecard uses the token price,** not the perp, because the API doesn't provide perp price history. See [How the Scorecard is scored](scorecard-method.md).
* **Live prices refresh every 30 to 60 seconds,** not tick by tick. Gap Radar is not a trading terminal.
* **Coverage** is the 25 most-traded tokenized stocks on the board and the 8 most-traded on the Scorecard.
* **A perp's price isn't a guarantee.** It's the market's best estimate, and it can be wrong, thin or briefly out of line on a small venue. Gap Radar uses the median across venues and ignores perps more than 25% from the token's price to limit this.

## Risks of tokenized stocks

* **Issuer risk:** a token is only as good as the company that issues it and holds the underlying shares.
* **Liquidity risk:** weekend pools can be thin. Large trades move the price; check price impact before you swap.
* **Oracle and peg risk:** tokens can drift from the real share, especially when the market is closed.
* **Access:** tokenized stocks aren't available to everyone. Check the issuer's terms and your local rules.

{% hint style="danger" %}
Gap Radar is not financial advice. A token flagged as underpriced can stay underpriced or fall further.
{% endhint %}
