// Every CoinGecko endpoint Gap Radar calls, what it powers, and its docs page.
// Paths verified against @coingecko/coingecko-typescript v9.1.1 (generated from CoinGecko's OpenAPI spec).
const DOCS = 'https://docs.coingecko.com/reference';

export const ENDPOINTS = {
  rwaMarkets: {
    path: '/rwas/markets',
    params: 'asset_type=stock&order=volume_desc&sparkline=true',
    powers: 'Board rows: tokenized stock price, 24h volume, and the 7-day sparkline used to read the last 16:00 ET close.',
    docs: `${DOCS}/rwas-markets`,
  },
  rwaDetail: {
    path: '/rwas/{id}',
    params: 'tokenized_market_data=true&perps_market_data=true&tokens=true',
    powers: 'Stock page: every issuer’s token, its Solana mint address, and aggregate perp volume and open interest.',
    docs: `${DOCS}/rwas-id`,
  },
  rwaTickers: {
    path: '/rwas/{id}/tickers',
    params: 'order=volume_desc',
    powers: 'Stock page: per-issuer price across CEX and DEX venues, used to highlight the cheapest version.',
    docs: `${DOCS}/rwas-tickers`,
  },
  rwaChart: {
    path: '/rwas/{id}/market_chart',
    params: 'days=14&interval=hourly',
    powers: 'Stock page chart with weekends shaded, plus the Monday Scorecard history.',
    docs: `${DOCS}/rwas-market-chart`,
  },
  underlyings: {
    path: '/derivatives/underlyings',
    params: 'underlying_type=rwa&rwa_ids={ids}',
    powers: 'Board: funding rate, open interest and perp volume per tokenized stock (the rwa_ids filter).',
    docs: `${DOCS}/derivatives-underlyings`,
  },
  derivatives: {
    path: '/derivatives',
    params: 'rwa_ids={ids}&contract_type=perpetual&per_page=250',
    powers: 'Live perp price per venue: the weekend fair value. Perpetual tickers filtered by rwa_ids and matched to each stock.',
    docs: `${DOCS}/derivatives-tickers`,
  },
  megafilter: {
    path: '/onchain/pools/megafilter',
    params: 'networks=solana&quote_token_preset=rwa_stock&sort=h24_volume_usd_desc',
    powers: 'Board: the most active Solana pools for tokenized stocks (Megafilter rwa_stock preset).',
    docs: `${DOCS}/pools-megafilter`,
  },
  tokenPools: {
    path: '/onchain/networks/solana/tokens/{address}/pools',
    params: 'include=dex',
    powers: 'Stock page: Solana liquidity pools for the token you can buy via Jupiter.',
    docs: `${DOCS}/top-pools-contract-address`,
  },
  trendingPools: {
    path: '/onchain/networks/solana/trending_pools',
    params: 'duration=24h&include=dex',
    powers: 'Board sidebar: what is trending on Solana right now, for context.',
    docs: `${DOCS}/trending-pools-network`,
  },
  coinChart: {
    path: '/coins/{id}/market_chart',
    params: 'vs_currency=usd&days=14&interval=hourly',
    powers: 'Stock page: the Solana token’s own price line next to the aggregate.',
    docs: `${DOCS}/coins-id-market-chart`,
  },
  fearGreed: {
    path: '/global/fear_and_greed_chart',
    params: 'days=7',
    powers: 'Board header: crypto Fear & Greed, a read on weekend risk appetite.',
    docs: `${DOCS}/global-fear-and-greed-chart`,
  },
};

export const ENDPOINT_LIST = Object.entries(ENDPOINTS).map(([key, v]) => ({ key, ...v }));
