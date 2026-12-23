# performance-tool-client

Single-page Next.js app behind [Chainstack Compare](https://compare.chainstack.com/?utm_source=github&utm_medium=referral&utm_campaign=performance-tool-client): RPC provider performance side by side. To run your own nodes, sign up for a [Chainstack account](https://console.chainstack.com/sign-up?utm_source=github&utm_medium=referral&utm_campaign=performance-tool-client).

Shows P50/P95/P99 latency, availability, the provider score, and per-region breakdowns across Ethereum, Solana, BNB Smart Chain, Arbitrum, Base, Hyperliquid, Robinhood, and Arc. Each chain is measured from three of the four probe regions.

This app only renders. The probes and dashboards that produce the data live in [compare-dashboard-functions](https://github.com/chainstacklabs/compare-dashboard-functions); this app queries their Grafana at request time and displays the score as Grafana computes it.

## Setup

Needs Node.js 26.

```bash
npm install
cp .env.sample .env.local
```

Set `GRAFANA_API_TOKEN` in `.env.local` — a Grafana service account token with the Viewer role. Without it the page renders but every metric shows as unavailable.

`NEXT_PUBLIC_CLIENT_DOMAIN` is optional — it sets the base URL for the canonical link and the `og:image` and `og:url` metadata, and defaults to `https://compare.chainstack.com`.

To run against your own Grafana, change `GRAFANA_URL` and `PROM_DS_UID` in `src/lib/grafana.ts` and the `CHAINS` list in `src/lib/queries.ts`. The dashboard links in `next.config.ts` and `src/components/RpcPerformance/RpcPerformancePage.tsx` hardcode the same host, so change it there too.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | dev server on localhost:3000 |
| `npm run build` | production build, includes type checking |
| `npm start` | serve the production build |
| `npm run lint` | ESLint |

No test suite — lint and build are the checks.

## URL parameters

- `protocol` — `ethereum`, `solana`, `bnb`, `arbitrum`, `base`, `hyperliquid`, `robinhood`, `arc`. Defaults to `ethereum`.
- `range` — `24h` or `7d`. Defaults to `7d`.

Unrecognized values fall back to the default, so links are safe to share.

## Layout

```
src/app/          # single route, layout, loading fallback
src/components/   # RpcPerformance/ holds the table, chips, range switcher
src/lib/          # PromQL, Grafana client, score fetch, URL params
```

## Contributing

Fork or branch from `main`, run `npm run lint` and `npm run build`, then open a pull request. Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).

See `AGENTS.md` before touching the data layer.

## License

[Apache 2.0](LICENSE).
