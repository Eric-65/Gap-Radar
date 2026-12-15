import { ENDPOINTS } from '@/lib/endpoints';

/** "Powered by CoinGecko · /endpoint ↗" — one per panel. */
export default function CgLink({ k }) {
  const e = ENDPOINTS[k];
  if (!e) return null;
  return (
    <a className="cg-link" href={e.docs} target="_blank" rel="noopener noreferrer" title={e.powers}>
      Powered by CoinGecko · {e.path} ↗
    </a>
  );
}
