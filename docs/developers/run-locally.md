---
description: Run Gap Radar on your own machine, or deploy your own copy.
---

# Run it locally

You need **Node.js 18.18 or later** (tested on Node 22).

```bash
git clone https://github.com/eric-65/gap-radar.git
cd gap-radar
npm install
cp .env.example .env.local
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Live data or demo data

Without an API key, Gap Radar runs on built-in demo data and labels every page **Demo data**. For live data, put a CoinGecko Pro API key in `.env.local`:

```bash
COINGECKO_API_KEY=your-key-here
```

| Variable | Required | Notes |
| --- | --- | --- |
| `COINGECKO_API_KEY` | For live data | CoinGecko Pro key. Read only on the server. Never prefix it with `NEXT_PUBLIC_`, or it would be sent to the browser |
| `GAP_RADAR_DEMO` | No | Set to `true` to force demo data even with a key |
| `NEXT_PUBLIC_SITE_URL` | No | Public address used for share cards. On Vercel it defaults to the production domain |

{% hint style="danger" %}
Never commit `.env.local` or paste your API key into code. It's already in `.gitignore`.
{% endhint %}

## Production build

```bash
npm run build
npm start
```

## Deploy to Vercel

1. Import the GitHub repo into [Vercel](https://vercel.com).
2. In **Settings → Environment Variables**, add `COINGECKO_API_KEY` for Production and Preview.
3. Deploy.
4. Optional: turn on **Analytics** in the project to count visitors. Buy clicks show up as page views of `/go/{symbol}`.
