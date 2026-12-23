# Repository guide for AI agents

Single-page Next.js app showing RPC provider performance. One route `/`, rendered `force-dynamic`, with `?protocol=` and `?range=` (`24h` or `7d`). Data comes from the Grafana that [compare-dashboard-functions](https://github.com/chainstacklabs/compare-dashboard-functions) feeds; this app only reads.

## Checks

`npm run lint` and `npm run build`. There is no test suite, so these are the only automated checks — run both before calling work done. For interactive changes, also load the page and click through it; the build passes on plenty that is broken at runtime.

Needs `GRAFANA_API_TOKEN` in `.env.local` or every metric reads as unavailable — a local run without it exercises the render path, not the data path, so clicking through proves less than it appears to.

Deeper sweeps are a one-off, not a per-PR gate, and deliberately not `devDependencies` — they add ~157 packages to a 433-package tree for something run a few times a year, against a repo that keeps its production audit at zero on purpose. Reach for them with `npx` when doing dead-code or dependency work:

- `npx knip` — unused files, exports and dependencies. The one that finds what grep misses, because it tells a function apart from a same-named property.
- `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` — unused locals and parameters, which the committed `tsconfig.json` does not enable.
- `npx eslint . --max-warnings 0` — fails on warnings that `npm run lint` prints but tolerates.
- `npx madge --circular --extensions ts,tsx --ts-config tsconfig.json src/` — import cycles. `--ts-config` is required: without it the `@/` alias goes unresolved and every aliased module is falsely reported as an orphan.
- `npx depcheck` — reports `tailwindcss`, `@tailwindcss/postcss` and the `@types/*` packages as unused. It cannot see CSS `@import`, a `.mjs` config, or ambient types, so treat those as noise; `knip` is right where the two disagree.

## Constraints

Each one is deliberate, looks like something to tidy up, and breaks if you do.

**Never compute the ranking score.** `src/lib/score.ts` reads it from a Grafana stat panel. An earlier JavaScript reimplementation drifted and disagreed on the Hyperliquid winner. The table's Score column displays the fetched value verbatim (since the formula became interpretable — mean p95 / SuccessRate³, averaged across regions — the old "never display" rule was lifted); any improvement to the formula belongs in the Grafana panel, not here.

**`api_method!="eth_subscribe"` in the latency selector is deliberate and asymmetric.** Block arrival is chain cadence, near-identical for every provider, so it would dominate the displayed latency averages — but the availability query and the Grafana score still count it on purpose. Don't "unify" the selectors in `queries.ts`.

**`activeProtocol` in `RpcPerformancePage.tsx` must stay React state**, not derived from `useSearchParams`. Chip clicks use `history.replaceState` to bypass the router on purpose; the page is `force-dynamic`, so routing each click would cost a server round trip.

**`loading.tsx` gets no `searchParams`** — Next passes none to a Suspense fallback. It must not guess the active protocol; guessing paints the wrong chip on every deep link.

**Keep `server-only` on anything reading `GRAFANA_API_TOKEN`.** It marks `grafana.ts`, `chain-data.ts`, and `score.ts`. The rest of `src/lib/` is shared with client components by design.

**Change the `package.json` overrides only in a dedicated dependency PR.** They are version floors: `postcss` because Next pins an exact version, `minimatch` because the ESLint plugins pin old majors, `sharp` for Next's optional dependency. With Next 16.4.5 both `npm audit` and `npm audit --omit=dev` are clean without them, so they can go, but removing them rewrites the lockfile — re-run both audits when you do.

**Gate on `npm audit --omit=dev`; it stays at zero.** The full `npm audit` can report advisories in dev-only tooling (the ESLint chain) that have no patched release; those never ship. Never run `npm audit fix --force`: it "fixes" them by downgrading `eslint-config-next` to 14.x.

**ESLint stays on 9.x.** `eslint-plugin-react` peers at `^9.7` and nothing higher, and no override fixes a peer range.

**Next rewrites `tsconfig.json` on every build.** `allowJs` and `resolveJsonModule` look unused — no `.js` file matches `include`, nothing imports JSON — but removing either lasts only until the next `npm run build`, which re-adds it and reformats the file.

## Conventions

Latencies are seconds in `src/lib/`, milliseconds after `metrics.ts`. `next.config.ts` owns the CSP, so new third-party scripts need their origin added there. Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).

**Do not reintroduce `@lemonsqueezy/wedges`.** It was removed because it pinned React 18 (peer dependency) and Tailwind 3 (its `wedgesTW` plugin) while contributing nothing — no component was ever rendered, and no wedges utility class was used. The dark-page defaults its plugin injected on `<html>` (`color`, `color-scheme`) now live in `globals.css`.

**Production is deployed manually, not on merge.** The Vercel Git integration builds a preview for every push, `main` included; it does not promote `main` to production. Production is a separate `vercel deploy --prod --scope chainstack --project chainstack-compare` from an up-to-date `main` checkout, so a merged change is not live until someone runs it. Check the preview before deploying. Agents deploy only when the maintainer explicitly asks.

**Never run `vercel link`, `vercel env` or `vercel pull`.** `vercel link --yes` pulls the project's environment variables into `.env.local`, replacing the local file, and appends `.env*` to `.gitignore`. `--project` picks the project for a deploy without linking.

**`.vercelignore` only affects the CLI deploy.** Git-integration previews clone the repository, so an ignore file filters nothing there; Vercel's docs describe it as "only relevant when using Vercel CLI". A production deploy from a local checkout uploads that directory, so if one is added it acts on production only, and the preview stops being an exact match. Docs and `LICENSE` showing up in the deployment source inspector is cosmetic: only `public/` and the build output are served, and `/README.md` returns 404.
