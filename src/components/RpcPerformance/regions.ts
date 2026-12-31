// Probe-region identity for the regional P95 columns. Display only — ranking is
// Grafana's score, which does its own region aggregation.
//
// Codes are Vercel region ids, except `us-west`: the queries (lib/queries.ts)
// merge the US West sites into that one label, and lhr1 (London) into `fra1`.
const REGION_LABEL: Record<string, string> = {
  fra1: 'DE', 'us-west': 'US', sin1: 'SG', hnd1: 'JP',
};

// Ethereum's `fra1` series is probed from London, every other chain's from Frankfurt.
const CHAIN_REGION_LABEL: Record<string, Record<string, string>> = {
  Ethereum: { fra1: 'UK' },
};

export const REGION_ORDER: string[] = ['DE', 'UK', 'US', 'SG', 'JP'];
export const REGION_EMOJI: Record<string, string> = { DE: '🇩🇪', UK: '🇬🇧', US: '🇺🇸', SG: '🇸🇬', JP: '🇯🇵' };

/**
 * Rename `region code → value` keys to the chain's display labels. Unmapped codes pass
 * through under their raw code; callers filter to REGION_ORDER.
 */
export function labelRegions(raw: Record<string, number>, chain: string): Record<string, number> {
  const labels = { ...REGION_LABEL, ...CHAIN_REGION_LABEL[chain] };
  return Object.fromEntries(
    Object.entries(raw).map(([code, val]) => [labels[code] ?? code, val]),
  );
}
