---
description: What's shipped, what's next, and what comes later.
---

# Roadmap

## Shipped (hackathon build, December 2026)

* Live board with the **Stale Friday close / Live perp fair value** switch, market status and countdown to the US open
* Stock pages: every issuer side by side with the cheapest highlighted, weekend-shaded chart, perp venues with funding, Solana pools
* **Buy via Jupiter** into the cheapest Solana version
* Monday Scorecard over the last 10 weekends, and the Docs Map
* Demo-data fallback, live CoinGecko status badge, weekend window shown in your own time zone
* This documentation

## Next

* **Score the real perp call.** Save the perp fair value every Monday at 9:00 AM New York time, so new weekends are scored on the perp itself, not the 24/7 token price.
* **Gap alerts.** Pick a token and get a message when its gap against the perp passes your threshold.
* **US market holidays and early closes,** so long weekends get the right window and countdown.
* **Board controls:** your own threshold (default 0.5%), filter by issuer, hide thin markets.

## Later

* **Better fair value:** weight perp venues by volume and open interest instead of a plain median, and add a funding-adjusted price.
* **Issuer spread history:** how far xStocks, Ondo and other versions of the same stock drift apart, and when.
* **Watchlist:** connect a Solana wallet (read-only) and see the gaps on the stocks you hold.
* **More 24/7 assets:** tokenized ETFs and indices, as perps for them appear.
* **Open data:** a public JSON feed and an embeddable board widget.

Have an idea, or a token you want alerts for? [Open an issue on GitHub](https://github.com/eric-65/gap-radar/issues).
