# Gap Radar · Weekend Fair Value

Tokenized stocks on Solana trade 24/7; the stock market doesn't. Gap Radar uses the **live perp price as weekend fair value**, flags tokens that are truly mispriced, and scores every Monday whether the weekend price called the open.

> Work in progress: full README (screenshots, prior art, live link) is coming.

## Setup
```bash
cp .env.example .env.local   # add COINGECKO_API_KEY (server-side only)
npm install
npm run dev
```
Without a key the app runs on built-in demo data.
