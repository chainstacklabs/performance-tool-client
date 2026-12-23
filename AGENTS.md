# Repository guide for AI agents

Single-route Next.js app that displays RPC provider performance. It only reads: the data comes from the Grafana that [compare-dashboard-functions](https://github.com/chainstacklabs/compare-dashboard-functions) feeds.

This file holds only what the code does not show. Read the comments in the file you change; most constraints are explained there too.

## Checks

- Run `npm run lint` and `npm run build`. There is no test suite.
- For interactive changes, also load the page and click through it. Without `GRAFANA_API_TOKEN` in `.env.local` every chain shows "Data unavailable", so the table, scores, and sorting are not exercised.
- For dead-code work, run `npx knip` and `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`. Keep such tools out of `devDependencies`; they are used a few times a year.

## Constraints

Each one is deliberate, even where it looks like something to tidy up.

- **Never compute the ranking score.** `src/lib/score.ts` reads it from a Grafana stat panel and the table shows that value. An earlier JavaScript version drifted from the dashboard. Formula changes belong in the Grafana panel.
- **Keep the latency and availability selectors different.** Latency queries in `src/lib/queries.ts` exclude `eth_subscribe`; the availability query and the Grafana success rate include it.
- **Keep `activeProtocol` in `RpcPerformancePage.tsx` as React state.** Chip clicks use `history.replaceState` to bypass the router. The page is `force-dynamic`, so routing each click would cost a server round trip.
- **Do not guess the active protocol in `loading.tsx`.** Next passes it no `searchParams`, and a guess highlights the wrong chip on deep links.
- **Keep `server-only` in `grafana.ts`, `chain-data.ts`, and `score.ts`.** The rest of `src/lib/` is shared with client components.
- **Watch the units.** Latencies are in seconds, except the `*ms` fields that `enrichProviders()` adds in `metrics.ts`. `regions` and `trend` stay in seconds.
- **Add new third-party origins to the CSP** in `next.config.ts`, or the browser blocks them.

## Dependencies

- `npm audit --omit=dev` stays at zero. Never run `npm audit fix --force`; it can downgrade packages.
- ESLint stays on 9.x until `eslint-plugin-react` supports a newer major.
- Change the `package.json` `overrides` only in a dedicated dependency PR. They are version floors for `postcss`, `minimatch`, and `sharp`. Both audits are clean without them on Next 16.4.5, but removing them rewrites the lockfile.
- Leave `allowJs` and `resolveJsonModule` in `tsconfig.json`. They look unused, but `next build` adds them back.

## Deployment

- Merging does not deploy to production. Vercel builds a preview for every push, `main` included.
- Production is a manual `vercel deploy --prod --scope chainstack --project chainstack-compare` from an up-to-date `main`. Check the preview first. Agents deploy only when the maintainer explicitly asks.
- Never run `vercel link`, `vercel env`, or `vercel pull`. They can overwrite `.env.local` with the project's variables.

Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
