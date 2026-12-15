// Labelled image slots. Drop files with these exact names into /public/images/.
// `brief` = what photo fits, `size` = recommended pixels / aspect, `where` = placement.
// Placeholders render all three so anyone can source the right image.
export const IMAGES = {
  hero: {
    file: 'hero.jpg',
    label: 'IMAGE 01 · HERO',
    where: 'Home · full-bleed under the nav',
    size: '1080×1440 px · portrait 3:4',
    brief: 'Bold, colourful portrait of a trader checking their phone at night or on a weekend, city lights behind. Vivid editorial style.',
    alt: 'Hands holding a phone that frames a city skyline at night, light trails behind',
  },
  fairvalue: {
    file: 'feature-fairvalue.jpg',
    label: 'IMAGE 02 · FEATURE: STALE vs LIVE',
    where: 'Stacked card 1 · cyan frame · overlay “Fair Value”',
    size: '1080×1350 px · portrait 4:5',
    brief: 'A clock or calendar showing Saturday, or a closed stock-exchange door.',
    alt: 'A face lit by streaks of red and gold light against black',
  },
  board: {
    file: 'feature-board.jpg',
    label: 'IMAGE 03 · FEATURE: BOARD',
    where: 'Stacked card 2 · pink frame · overlay “Live Board”',
    size: '1080×1350 px · portrait 4:5',
    brief: 'Close-up of a price screen or ticker with glowing numbers.',
    alt: 'Close-up of a candlestick trading chart glowing on a screen',
  },
  scorecard: {
    file: 'feature-scorecard.jpg',
    label: 'IMAGE 04 · FEATURE: SCORECARD',
    where: 'Stacked card 3 · green frame · overlay “Monday Call”',
    size: '1080×1350 px · portrait 4:5',
    brief: 'Monday morning: coffee and a phone, the market opening bell, or a sunrise skyline.',
    alt: 'Low sun pouring down a narrow city street as a cyclist rides through',
  },
  buy: {
    file: 'feature-buy.jpg',
    label: 'IMAGE 05 · FEATURE: BUY',
    where: 'Stacked card 4 · yellow frame · overlay “Buy on Solana”',
    size: '1080×1350 px · portrait 4:5',
    brief: 'A hand holding a phone with a wallet app, in purple/green Solana tones.',
    alt: 'Hands holding a smartphone, thumb on the screen',
  },
  cta: {
    file: 'section-cta.jpg',
    label: 'IMAGE 06 · SECTION BG',
    where: '“Ready to trade the weekend?” CTA · cyan→mint gradient',
    size: '1080×1350 px · portrait 4:5 · subject cut-out works best',
    brief: 'A person on their phone in a playful pose, bright colours.',
    alt: 'A child in a red polka-dot dress blowing confetti while someone films on a phone',
  },
  tsla: {
    file: 'stock-tsla.jpg',
    label: 'IMAGE 07 · STOCK BANNER TSLA',
    where: 'Top of the TSLA stock page',
    size: '1600×900 px · landscape 16:9',
    brief: 'EV / open-road mood imagery. No company logos.',
    alt: 'A red electric car parked beside open grassland',
  },
  nvda: {
    file: 'stock-nvda.jpg',
    label: 'IMAGE 08 · STOCK BANNER NVDA',
    where: 'Top of the NVDA stock page',
    size: '1600×900 px · landscape 16:9',
    brief: 'A glowing chip or circuit board close-up. No company logos.',
    alt: 'Hands fitting a memory module into a computer motherboard',
  },
  aapl: {
    file: 'stock-aapl.jpg',
    label: 'IMAGE 09 · STOCK BANNER AAPL',
    where: 'Top of the AAPL stock page',
    size: '1600×900 px · landscape 16:9',
    brief: 'A sleek phone or product on a minimal surface. No company logos.',
    alt: 'A smartphone in a green case lying on a wooden desk',
  },
  footer: {
    file: 'footer.jpg',
    label: 'IMAGE 10 · FOOTER',
    where: 'Behind the giant “Gap Radar” footer text',
    size: '1080×1350 px · portrait 4:5',
    brief: 'A moody, colourful close-up portrait. Keep the lower half darker so white text reads.',
    alt: 'A portrait lit by neon pink and cyan light-up glasses',
  },
  og: {
    file: 'og.png',
    label: 'IMAGE 11 · OG CARD',
    where: 'Social share preview (not shown on the page)',
    size: '1200×630 px exactly · PNG',
    brief: 'The Gap Radar wordmark on yellow with a board screenshot.',
    alt: 'Gap Radar wordmark on yellow',
  },
};

/** Banner slot for a stock page by ticker symbol; falls back to the board image slot. */
export function bannerFor(symbol = '') {
  const s = symbol.toLowerCase().replace(/x$/, '');
  return IMAGES[s] || IMAGES.board;
}
