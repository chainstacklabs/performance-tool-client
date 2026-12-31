// Probe-region identity for the regional P95 columns. Display only — ranking is
// Grafana's score, which does its own region aggregation.
//
// Codes are Vercel region ids, except `us-west`: the queries (lib/queries.ts)
// merge the US West sites into that one label, and the EU sites into `fra1`.
const REGION_LABEL: Record<string, string> = {
  fra1: 'EU', 'us-west': 'US', sin1: 'SG', hnd1: 'JP',
};

export const REGION_ORDER: string[] = ['EU', 'US', 'SG', 'JP'];
export const REGION_EMOJI: Record<string, string> = { EU: '🇪🇺', US: '🇺🇸', SG: '🇸🇬', JP: '🇯🇵' };

/**
 * Rename `region code → value` keys to display labels. Unmapped codes pass
 * through under their raw code; callers filter to REGION_ORDER.
 */
export function labelRegions(raw: Record<string, number>): Record<string, number> {
  return Object.fromEntries(
    Object.entries(raw).map(([code, val]) => [REGION_LABEL[code] ?? code, val]),
  );
}
