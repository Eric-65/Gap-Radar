// Demo dataset: used whenever the API key is missing or a CoinGecko call fails,
// so every page always renders. Numbers are illustrative, not live.

const BASE = [
  // id, symbol, name, sector, lastClose, perpPremium (perp vs close), tokenSkew (token vs perp)
  ['tsla', 'TSLA', 'Tesla', 'EV', 431.2, 0.021, -0.012],
  ['nvda', 'NVDA', 'NVIDIA', 'Semis', 181.4, -0.014, 0.009],
  ['aapl', 'AAPL', 'Apple', 'Hardware', 252.1, 0.004, 0.001],
  ['msft', 'MSFT', 'Microsoft', 'Software', 511.6, -0.006, -0.002],
  ['amzn', 'AMZN', 'Amazon', 'Retail', 228.9, 0.011, -0.008],
  ['googl', 'GOOGL', 'Alphabet', 'Software', 244.3, 0.007, 0.004],
  ['meta', 'META', 'Meta Platforms', 'Social', 712.5, -0.018, 0.013],
  ['coin', 'COIN', 'Coinbase', 'Crypto', 338.7, 0.034, -0.021],
  ['mstr', 'MSTR', 'Strategy', 'Crypto', 352.9, 0.041, 0.006],
  ['hood', 'HOOD', 'Robinhood', 'Fintech', 128.4, 0.026, -0.015],
  ['crcl', 'CRCL', 'Circle', 'Fintech', 141.8, -0.031, 0.019],
  ['spy', 'SPY', 'S&P 500 ETF', 'Index', 668.2, 0.003, -0.001],
  ['qqq', 'QQQ', 'Nasdaq-100 ETF', 'Index', 601.7, 0.005, 0.002],
];

const ISSUERS = [
  { id: 'xstocks', name: 'xStocks', suffix: 'x' },
  { id: 'ondo', name: 'Ondo Global Markets', suffix: 'on' },
  { id: 'remora', name: 'Remora Markets', suffix: 'r' },
];
const VENUES = ['Hyperliquid', 'Bitget Futures', 'Gate Futures', 'BingX Futures'];

// Smooth pseudo-random wiggle so the demo board "ticks".
function wiggle(seed, t = Date.now()) {
  const x = Math.sin(seed * 12.9898 + Math.floor(t / 15000) * 0.37) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 0.002;
}

export function demoAssets() {
  return BASE.map(([id, symbol, name, sector, close, perpPrem, skew], i) => {
    const perp = close * (1 + perpPrem + wiggle(i));
    const token = perp * (1 + skew + wiggle(i + 50));
    return {
      id,
      symbol,
      name,
      sector,
      image: null,
      tokenPrice: token,
      perpPrice: perp,
      lastClose: close,
      funding: perpPrem * 0.012 + wiggle(i + 9) * 0.5,
      openInterest: 2e6 + i * 1.7e6,
      volume24h: 3e6 + ((i * 7919) % 13) * 1.1e6,
      perpVolume24h: 9e6 + ((i * 104729) % 17) * 2.3e6,
      venues: VENUES.slice(0, 2 + (i % 3)).map((v, j) => ({
        name: v,
        symbol: `${symbol}-USD`,
        price: perp * (1 + (j - 1) * 0.0009),
        funding: perpPrem * 0.012 + (j - 1) * 0.00004,
        openInterest: 1e6 + j * 8e5 + i * 3e5,
        volume24h: 4e6 + j * 2e6,
      })),
      tokens: ISSUERS.slice(0, 1 + (i % 3)).map((iss, j) => ({
        id: `${id}-${iss.id}`,
        symbol: `${symbol}${iss.suffix}`,
        issuer: iss.name,
        price: token * (1 + (j - 1) * 0.0031),
        volume24h: 1.2e6 / (j + 1),
        solanaMint: j === 0 ? 'XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB' : null,
      })),
    };
  });
}

export function demoChart(asset, days = 14) {
  const now = Date.now();
  const pts = [];
  const step = 3600e3;
  let p = asset.lastClose * 0.96;
  for (let t = now - days * 86400e3; t <= now; t += step) {
    p *= 1 + Math.sin(t / 9e6) * 0.0016 + wiggle(t % 97, t) * 2;
    pts.push([t, p]);
  }
  pts[pts.length - 1][1] = asset.tokenPrice;
  return pts;
}

export function demoPools(asset) {
  return [
    { name: `${asset.symbol}x / USDC`, dex: 'Raydium', reserveUsd: 1.9e6, volume24h: 6.4e5, priceUsd: asset.tokenPrice, address: 'demo-pool-1' },
    { name: `${asset.symbol}x / SOL`, dex: 'Orca', reserveUsd: 7.2e5, volume24h: 2.1e5, priceUsd: asset.tokenPrice * 1.002, address: 'demo-pool-2' },
    { name: `${asset.symbol}x / USDT`, dex: 'Meteora', reserveUsd: 3.1e5, volume24h: 9.8e4, priceUsd: asset.tokenPrice * 0.998, address: 'demo-pool-3' },
  ];
}

export function demoScorecard() {
  // 10 recent weekends x top tickers: did weekend perp (fair value) beat Friday close?
  const rows = [];
  const syms = ['TSLA', 'NVDA', 'AAPL', 'COIN', 'MSTR', 'META', 'AMZN', 'HOOD'];
  const today = new Date();
  for (let w = 1; w <= 10; w++) {
    const mon = new Date(today);
    mon.setUTCDate(today.getUTCDate() - ((today.getUTCDay() + 6) % 7) - 7 * (w - 1));
    syms.forEach((s, i) => {
      const close = 100 + i * 37;
      const move = Math.sin(w * 3.1 + i) * 0.03;
      const open = close * (1 + move);
      // Weekend call captures ~60% of the move on average, with noise: realistic, not perfect.
      const weekend = close * (1 + move * (0.6 + 0.9 * Math.cos(w * 1.7 + i * 2.3)) + Math.sin(w * i + 1) * 0.008);
      rows.push({ week: mon.toISOString().slice(0, 10), symbol: s, fridayClose: close, weekendFair: weekend, mondayOpen: open });
    });
  }
  return rows;
}

export function demoFearGreed() {
  return { value: 58, sentiment: 'greed' };
}
