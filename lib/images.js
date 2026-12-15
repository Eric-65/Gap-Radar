// Labelled image slots. Drop files with these exact names into /public/images/.
export const IMAGES = {
  hero: { file: 'hero.jpg', label: 'IMAGE 01 · HERO', alt: 'A trader checking their phone at night, city lights behind them' },
  fairvalue: { file: 'feature-fairvalue.jpg', label: 'IMAGE 02 · FEATURE: STALE vs LIVE', alt: 'A calendar stuck on Saturday while markets are closed' },
  board: { file: 'feature-board.jpg', label: 'IMAGE 03 · FEATURE: BOARD', alt: 'Close-up of a price screen with glowing numbers' },
  scorecard: { file: 'feature-scorecard.jpg', label: 'IMAGE 04 · FEATURE: SCORECARD', alt: 'Monday morning coffee and a phone at market open' },
  buy: { file: 'feature-buy.jpg', label: 'IMAGE 05 · FEATURE: BUY', alt: 'A hand holding a phone with a Solana wallet app' },
  cta: { file: 'section-cta.jpg', label: 'IMAGE 06 · SECTION BG', alt: 'A person on their phone in a playful pose' },
  tsla: { file: 'stock-tsla.jpg', label: 'IMAGE 07 · STOCK BANNER TSLA', alt: 'An electric car on an open road' },
  nvda: { file: 'stock-nvda.jpg', label: 'IMAGE 08 · STOCK BANNER NVDA', alt: 'A glowing computer chip on a circuit board' },
  aapl: { file: 'stock-aapl.jpg', label: 'IMAGE 09 · STOCK BANNER AAPL', alt: 'A sleek phone on a minimal surface' },
  footer: { file: 'footer.jpg', label: 'IMAGE 10 · FOOTER', alt: 'A moody, colourful close-up portrait' },
  og: { file: 'og.png', label: 'IMAGE 11 · OG CARD', alt: 'Gap Radar wordmark on yellow' },
};

/** Banner slot for a stock page by ticker symbol; falls back to the board image slot. */
export function bannerFor(symbol = '') {
  const s = symbol.toLowerCase().replace(/x$/, '');
  return IMAGES[s] || IMAGES.board;
}
