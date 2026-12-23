# performance-tool-client

The web page behind [Chainstack Compare](https://compare.chainstack.com/?utm_source=github&utm_medium=referral&utm_campaign=performance-tool-client): RPC provider performance side by side. To run your own nodes, sign up for a [Chainstack account](https://console.chainstack.com/sign-up?utm_source=github&utm_medium=referral&utm_campaign=performance-tool-client).

It shows the provider score, availability, P50/P95/P99 latency, and P95 latency per region for Ethereum, Solana, BNB Smart Chain, Arbitrum, Base, Hyperliquid, Robinhood, and Arc. Each chain is measured from three regions.

This app only displays data. The probes and dashboards that produce it live in [compare-dashboard-functions](https://github.com/chainstacklabs/compare-dashboard-functions). The page reads their Grafana on the server, caches results for three minutes, and shows the score exactly as Grafana computes it.

## Run locally

This is a standard Next.js app that needs Node.js 26. Copy `.env.sample` to `.env.local` and set `GRAFANA_API_TOKEN`, a Viewer service account token for the Grafana instance. Without it, the page loads but shows "Data unavailable".

The app points at Chainstack's Grafana. To use your own, run the probes from compare-dashboard-functions and replace the Grafana host, data source, and dashboard tokens in the code.

## Link to a view

Two URL parameters select what the page shows, so links are safe to share:

- `protocol` — `ethereum`, `solana`, `bnb`, `arbitrum`, `base`, `hyperliquid`, `robinhood`, or `arc`. The default is `ethereum`.
- `range` — `24h` or `7d`. The default is `7d`.

Unrecognized values fall back to the default.

## Contributing

Open a pull request against `main`. [AGENTS.md](AGENTS.md) lists the checks to run and the design constraints to keep, for people and coding agents alike.

## License

[Apache 2.0](LICENSE)
