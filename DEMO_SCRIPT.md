# Gap Radar: 3-Minute Demo Script

**Setup before recording**
- Open the live app on a phone-sized window (390px wide) or your phone with screen recording.
- Check the board shows **“Live · 60s”**, not “Demo data”. If it says demo, the API key isn’t set in Vercel.
- Have these tabs ready: Home, `/board`, `/stock/tsla` (or the board’s top mover), `/scorecard`, `/docs-map`.
- Turn on Do Not Disturb. Speak slowly; the timings below leave room.

---

## 0:00–0:20 · The hook (Home, hero)

**On screen:** the landing page hero, “The weekend *has* a price.”

> “Tokenized stocks like TSLAx trade on Solana twenty-four seven. The stock market doesn’t. It closes Friday at four and opens Monday at nine-thirty. So what is a tokenized stock actually worth on a Saturday?”

## 0:20–0:45 · The problem (scroll the stacked cards)

**On screen:** scroll slowly through the four stacking cards; the page colour shifts with each one. Pause on card 1, “Fair Value”.

> “Today’s trackers compare the token with Friday’s closing price. By Saturday that price is stale. A token three percent above Friday’s close might be fairly priced, or badly mispriced. The stale reference can’t tell you which.”
>
> “Gap Radar uses a better reference: the live perpetual futures price. CoinGecko’s own research shows perps lead price discovery when the market is closed. So we treat the perp as weekend fair value.”

## 0:45–1:30 · The money shot (Board toggle)

**On screen:** tap **Launch app** → `/board`. Point at the **Market closed** badge and the **countdown to the US open**.

> “This is the live board. Every tokenized stock: token price, perp price, last close, gap, funding and volume, all from the CoinGecko API.”

**Action:** tap **“Stale Friday close”**. Wait for the rows to re-sort. Then tap **“Live perp fair value”**.

> “Here’s the board the way everyone else sees it: gaps versus Friday. Now watch when I switch to live perp fair value.”
>
> “The rows re-sort and recolour. Green is underpriced against fair value, pink is overpriced. And this line tells you how many signals changed. Those are false alarms, or real gaps the stale view missed.”

**Action:** point at one green row. Tap it.

## 1:30–2:05 · Stock page (act on it)

**On screen:** the stock page banner with “Cheap vs perp”.

> “Say it’s TSLA. The token’s trading below its perp: cheap against fair value.”

**Action:** scroll through: price boxes → chart → issuers → perp venues → Solana pools → Buy button.

> “The chart shades every weekend pink, so you can see the gap open and close. Below, every issuer’s version of the same stock, with the cheapest highlighted. Then the perp venues with funding and open interest, and the Solana pools where it trades. And one tap opens Jupiter to buy it with Phantom.”

## 2:05–2:35 · Proof (Monday Scorecard)

**On screen:** `/scorecard`, the giant yellow hit-rate card.

> “A fair-value claim is only worth something if it’s right. So every Monday, Gap Radar scores itself: did the weekend price call Monday’s open better than Friday’s close? This is the hit rate, with the average error of each, and every weekend is on the record below.”

## 2:35–2:55 · Built on CoinGecko (Docs Map)

**On screen:** `/docs-map`, then point at the floating **● Powered by CoinGecko** badge.

> “Everything runs on the CoinGecko API: the RWA endpoints for tokenized stocks, derivatives underlyings with the rwa_ids filter for funding, derivatives tickers for perp prices, the Megafilter rwa_stock preset and GeckoTerminal for Solana pools, market charts, and Fear and Greed. Every panel links to its endpoint, and the key never touches the browser.”

## 2:55–3:00 · Close (footer)

**On screen:** scroll to the giant “Gap Radar” footer.

> “Gap Radar. The weekend has a price, and now you can see it.”

---

### Backup lines (if something misbehaves live)
- **Board shows “Demo data”:** “The app falls back to demo data so it always renders. Live mode uses the same code path with the API key.”
- **Market is open while recording:** “Right now the market’s open, so the two views mostly agree. The gap matters from Friday 4pm to Monday 9:30.” Then show the shaded weekends on the chart.
- **A stock has no perp:** “Not every tokenized stock has a perp market yet; those rows say ‘No perp’ instead of guessing.”
