---
description: A hands-on checklist for trying Gap Radar like a real user, on your phone.
---

# Test it yourself

Work through this on your phone at https://gap-radar-phi.vercel.app. It takes about 20 minutes. Tick each box when it works; in the app, your ticks are saved on your device, so you can stop and come back. If something doesn't work, note it with the [bug report](#if-something-is-wrong) format at the end.

> **Best time:** the weekend, from Friday 4 PM to Monday 9:30 AM New York time. That's when gaps are real. Run [part 9](#9-on-a-weekday) once on a weekday too.

---

## 1. First look (landing page)

Open https://gap-radar-phi.vercel.app

- [ ] The page loads in under about 3 seconds, with the big photo at the top.
- [ ] The menu (top left) opens full screen, and every link in it works.
- [ ] Scroll down: the feature cards stack on top of each other and the background changes colour.
- [ ] The stats show real numbers (tokens tracked, hit rate), not dashes.
- [ ] The floating badge at the bottom right says **Powered by CoinGecko API**, with a green dot. It never stays on "Checking…".
- [ ] No page anywhere says **Demo data**. If one does, live data has stopped: check the API key in Vercel.

## 2. The board

Open https://gap-radar-phi.vercel.app/board

- [ ] The badge says **Market closed · weekend** on the weekend, with a countdown to Monday's open.
- [ ] Tap **Stale Friday close**. Write down the Underpriced / Overpriced / Fair counts: ___ / ___ / ___
- [ ] Tap **Live perp fair value**. The rows re-sort and change colour, and the counts change: ___ / ___ / ___
- [ ] The line under the title says "*N* of 25 signals change…". N = ___
- [ ] Every row shows a token price, a perp price, a Friday close and funding. Note any row with **No perp** or a dash: ___
- [ ] Scroll to the pools and Fear & Greed panels. They show data, and their **Powered by CoinGecko** links open the CoinGecko docs.

## 3. Check the numbers are real

Pick one stock, for example Tesla.

- [ ] Find its tokenized stock on coingecko.com (search "Tesla xStock" or "TSLAx"). Its price is close to the **Token** price on the board (within about 1%; prices move).
- [ ] The **Fri close** is close to Tesla's real closing price last Friday (check Google Finance or Yahoo Finance).
- [ ] The **Perp** price is near the Tesla perp price on an exchange you use (for example Hyperliquid or Bitget), if you have one.

## 4. A stock page

Tap a row on the board.

- [ ] The page opens on that stock (not a different one), with a banner and the four numbers: Token, Perp fair value, Gap vs perp, Gap vs Fri close.
- [ ] The chart shows 14 days, with weekends shaded pink. Touch the chart: the tooltip shows the date in your own time zone.
- [ ] **Every issuer's version** lists several tokens, and exactly one is marked **Cheapest**. It really does have the lowest price in the list.
- [ ] **Perp venues & funding** and **Solana pools** have rows.
- [ ] Try typing an address that doesn't exist, for example https://gap-radar-phi.vercel.app/stock/abcxyz. You get a "We don't track that one" page with a link back to the board. It must not show a stock.
- [ ] https://gap-radar-phi.vercel.app/stock/tsla opens Tesla (ticker symbols work in the address).

## 5. Buy via Jupiter

On a stock page, tap **Buy via Jupiter**.

- [ ] An "Opening Jupiter…" page appears, then Jupiter opens on its own within a second or two.
- [ ] Jupiter's swap is **USDC → the stock's token**, and the token is the one marked **On Solana** with the lowest price on the stock page.
- [ ] Connect Phantom on Jupiter. The quote you're shown is close to Gap Radar's price for that token.
- [ ] *(Optional, real money)* Swap a very small amount, for example $1–2. Check the token arrives in Phantom. Check the price impact first; weekend pools can be thin.
- [ ] Press back. You return to Gap Radar.

## 6. Monday Scorecard

Open https://gap-radar-phi.vercel.app/scorecard

- [ ] The big yellow number is a percentage, and the line below says "… *X* of *Y* times".
- [ ] The two average misses are shown, and the weekend call's is smaller than Friday close's.
- [ ] The table lists recent Mondays, each row marked **Hit** or **Miss**.
- [ ] **On Monday after 10 AM New York time:** reload. Last weekend appears as a new row in the table.

## 7. Docs Map and links

- [ ] https://gap-radar-phi.vercel.app/docs-map lists every endpoint, and the doc links open CoinGecko's docs.
- [ ] Footer links all work.

## 8. Sharing and phone checks

- [ ] Paste https://gap-radar-phi.vercel.app into a WhatsApp chat or an X draft. The preview shows the yellow Gap Radar card.
- [ ] Turn your phone sideways: nothing is cut off or overlapping.
- [ ] Switch your phone to dark mode and reload: everything is still readable.
- [ ] Nothing on any page needs sideways scrolling, apart from the tables, which scroll inside their box.
- [ ] Try it on a laptop too: the layout widens and still looks right.
- [ ] On slow mobile data, pages still load and show content (grey placeholders first is fine).

## 9. On a weekday

Open the board on a weekday.

- [ ] During US market hours (9:30 AM–4 PM New York) the badge says **Market open**, and most rows are **Fair**. That is correct.
- [ ] A note explains that gaps are small on weekdays and shows the weekend window in **your** time zone. Check that the times are right for where you are.

## 10. After testing: check your numbers

- [ ] In Vercel, open the project's **Analytics** tab (turn it on first if you haven't). Your visits appear, and each Buy tap shows up as a page view of `/go/…`.

---

## If something is wrong

Write it down like this, with a screenshot, and send it to me or [open an issue](https://github.com/eric-65/gap-radar/issues):

```
Page:      (address, e.g. /stock/tesla)
Time:      (your local time and day)
Device:    (phone model and browser)
I did:     (what you tapped)
I expected:
I saw:
```

---

## Automated tests (for developers)

The repo also has 74 automated unit tests for the maths, the market clock, the data matching, the docs' links and API-key safety. They use a fake CoinGecko, so they need no key and cost no API calls:

```bash
npm install
npm test
```
