# 🦎 LongTail Due-Diligence Agent

**A token due-diligence agent for Solana.** Give it a Solana mint address (or a CoinGecko coin id) and it autonomously gathers live market data from the **CoinGecko API** and live mint/holder data from **Solana mainnet RPC**, then writes a short due-diligence memo in which **every figure is traceable to the exact source URL it came from** — plus deterministic risk flags (mint authority, freeze authority, holder concentration, turnover, drawdown) and a 0–100 risk score.

Built for the **CoinGecko × Superteam "Long Tail" Hackathon** (1–15 Dec 2026), **AI Agents track**.
Builder: Tegoons Gons — X [@Tegoonsz](https://x.com/Tegoonsz) · Superteam Earn [@Tegoonsz](https://superteam.fun/earn/t/Tegoonsz)

![Demo screenshot](docs/screenshot-demo.png)

## Why

Long-tail Solana tokens are where most retail losses happen: mint authority still live, freeze authority still live, three wallets holding 60% of supply, $400 of daily volume against a $2M "market cap". None of that is hidden — it's just scattered across an API and an RPC node. This agent does the boring 10 minutes of checking for you, in seconds, and shows its work: no invented numbers, every claim carries its source.

## What it does

1. **Resolves** your input: a base58 mint → CoinGecko coin via `/coins/solana/contract/{address}`; or accepts a CoinGecko id directly.
2. **Gathers CoinGecko data**: coin detail + market data, 7-day price history (→ volatility & drawdown), and same-category comparables (category names are mapped to real category ids via `/coins/categories/list` — e.g. "Meme" → `meme-token`).
3. **Gathers Solana data** (public mainnet JSON-RPC): `getAccountInfo` on the mint (mint authority, freeze authority, decimals, true on-chain supply) and `getTokenLargestAccounts` (holder concentration).
4. **Optionally** pulls CoinGecko **Onchain API** pool data (`/onchain/networks/solana/tokens/{address}/info` + `/pools`) when an API key is provided.
5. **Scores & writes** the memo: risk flags with evidence, a deterministic score, and a Sources section listing every URL used. Output: Markdown + JSON + standalone HTML.

## Quick start

Requirements: Node.js ≥ 18. No dependencies, no API key needed for the core path.

```bash
git clone https://github.com/tegoons/longtail-due-diligence-agent.git
cd longtail-due-diligence-agent

# BONK (Solana long-tail meme token) by mint address
node src/agent.js DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 --out examples

# USDC on Solana by mint address
node src/agent.js EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v --out examples

# Or by CoinGecko coin id
node src/agent.js solana --out examples
```

Outputs land in the `--out` folder as `memo-<coin>.md`, `memo-<coin>.json`, `memo-<coin>.html`.

**Static demo page** (the two example memos below, no server): open [`demo/index.html`](demo/index.html) in a browser, or see the live GitHub Pages link in this repo's About section. Regenerate it with `node src/build-demo.js`.

### Optional: CoinGecko API key (enables Onchain pool data)

```bash
cp .env.example .env   # then fill in, or export in your shell
export COINGECKO_API_KEY=<your key>          # free Demo key works
export COINGECKO_KEY_TYPE=demo               # or "pro" for a Pro/Analyst key
```

Hackathon builders: the complimentary Analyst key (claim form closes **12 Dec 2026, 23:59 UTC**, access until 31 Dec) also works — set `COINGECKO_KEY_TYPE=pro`. **Never commit a real key** (hackathon rule: leaked keys disqualify an entry).

## Example output (real runs, 5 Dec 2026)

- **BONK** — risk score **100/100**: mint & freeze authority both `null` on-chain; price $0.0000017, mcap ≈ $149M (CoinGecko), −24% from its 7-day high. Full memo: [`examples/memo-bonk.md`](examples/memo-bonk.md)
- **USDC (Solana)** — risk score **40/100**: mint & freeze authority **live** (correct for a regulated issuer — the agent flags the *capability*, the reader judges the issuer). Full memo: [`examples/memo-usd-coin.md`](examples/memo-usd-coin.md)

Known limitation seen in these runs: the public Solana RPC cluster rate-limits `getTokenLargestAccounts` per-method (`429 Too many requests for a specific RPC call`); the agent retries across public endpoints and, when still limited, says so in the memo's Notes instead of inventing holder numbers. With any non-public RPC endpoint (`SOLANA_RPC_URL`) the section populates.

## How CoinGecko API is used

CoinGecko data is the **core** of the product — market truth comes only from CoinGecko:

| Endpoint | What the agent uses it for |
|---|---|
| `GET /api/v3/ping` | Health check / connectivity |
| `GET /api/v3/coins/solana/contract/{mint}` | Resolves a Solana mint address to a CoinGecko coin |
| `GET /api/v3/coins/{id}?market_data=true` | Price, market cap, FDV, 24h volume, 24h/7d change, ATH, supplies, categories |
| `GET /api/v3/coins/{id}/market_chart?days=7` | 7-day price history → realised volatility, drawdown from high |
| `GET /api/v3/coins/categories/list` | Maps category names → category ids (names ≠ ids) |
| `GET /api/v3/coins/markets?category={id}` | Same-category comparables (top 5 by market cap) |
| `GET /api/v3/onchain/networks/solana/tokens/{mint}/info` *(key required)* | Onchain token info |
| `GET /api/v3/onchain/networks/solana/tokens/{mint}/pools` *(key required)* | Top Solana DEX pools, reserves, 24h volume |

Notes from building: the Onchain API returns **401 without an API key**, so the keyless core path uses the public v3 API (which covers the same coins) and the agent degrades gracefully, documenting the limitation in every memo. Data is attributed wherever shown ("Market data powered by CoinGecko API"), per the CoinGecko attribution guide.

## How Solana is used

Solana is not decoration — the structural risk checks are only possible on-chain:

- **`getAccountInfo` (jsonParsed) on the mint account** — mint authority, freeze authority, decimals, and true on-chain supply, read live from mainnet. This is the source of the two highest-weight risk flags.
- **`getTokenLargestAccounts`** — the 20 largest token accounts → top-1 / top-10 share of supply (holder concentration), with an explicit caveat that accounts ≠ beneficial owners (pools/exchanges are accounts too).
- Works for **any SPL mint**, including long-tail tokens CoinGecko's coin list hasn't indexed: resolution failure is reported, and the Solana sections still run.
- RPC endpoint is configurable via `SOLANA_RPC_URL` (defaults to the public mainnet cluster, with public fallbacks on 429).

## Built during the hackathon

This is a **brand-new project created for this hackathon** (first commit December 2026, inside the 1–15 Dec build window). Nothing here is prior work; there is no existing project being re-entered. Everything — agent, scoring rules, demo page, examples — was built from 1 Dec onwards for Long Tail, AI Agents track. One project, one track.

## Project layout

```
src/agent.js        the agent (zero dependencies, Node >= 18)
src/build-demo.js   builds demo/index.html from the example memo JSONs
examples/           real generated memos (BONK + USDC: .md / .json / .html)
demo/index.html     static demo page generated from the examples
docs/               screenshots
.env.example        optional API key / RPC config template
```

## Screenshots

![Demo page](docs/screenshot-demo.png)
![BONK memo](docs/screenshot-memo-bonk.png)

## Roadmap ideas

- CoinGecko Onchain megafilter new-pool scout mode (daily brief)
- Holder history over time (CoinGecko holder chart data with Analyst key)
- Telegram/X posting of memos on demand

## Disclaimer

Not financial advice. The agent summarises public data with deterministic rules; a clean score is not a safety guarantee, and a flag is not an accusation (see the USDC example). Verify before acting.

*Market data powered by CoinGecko API.*
