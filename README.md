# 🦎 LongTail Due-Diligence Agent

**Paste a Solana mint address → get a due-diligence memo in seconds.** The agent pulls live market data from the **CoinGecko API** and live mint/holder data from **Solana mainnet RPC**, applies transparent deterministic risk rules, and writes a memo in which **every figure is traceable to the exact source URL it came from**. No invented numbers, ever.

### ▶️ [Live demo](https://tegoons.github.io/longtail-due-diligence-agent/) · 🎬 [Demo video (1:49)](https://youtube.com/shorts/20gBEt4RKbw) · 🏆 [Superteam submission](https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data/)

Built for the **CoinGecko × Superteam "Long Tail" Hackathon** (1–15 Dec 2026), **AI Agents track** — brand-new project, built from scratch inside the build window.
Builder: Tegoons Gons — X [@Tegoonsz](https://x.com/Tegoonsz) · Superteam Earn [@Tegoonsz](https://superteam.fun/earn/t/Tegoonsz)

![Demo screenshot](docs/screenshot-demo.png)

## TL;DR for judges

| | |
|---|---|
| **Input** | Any Solana SPL mint address, or a CoinGecko coin id |
| **Output** | Due-diligence memo (Markdown + JSON + standalone HTML): verdict, 0–100 risk score, risk flags with evidence, market snapshot, 7-day price action, on-chain mint state, holder concentration, same-category comparables, and a Sources section with every URL used |
| **Data** | CoinGecko API (market truth) + Solana mainnet JSON-RPC (structural truth). Nothing else |
| **Run it** | Node.js ≥ 18, **zero dependencies, no API key needed** for the core path: `node src/agent.js <mint>` |
| **Proof** | Two real memos ship in [`examples/`](examples/) — BONK **100/100** vs USDC-on-Solana **40/100** (below) |

## Real results (agent runs, 5 Dec 2026)

| Token | Score | Why |
|---|---|---|
| **BONK** ([full memo](examples/memo-bonk.md)) | **100/100** — no structural red flags | Mint & freeze authority both `null` on-chain; price $0.0000017, mcap ≈ $149M (CoinGecko), −24% from its 7-day high |
| **USDC on Solana** ([full memo](examples/memo-usd-coin.md)) | **40/100** — CAUTION | Mint & freeze authority **live** (correct for a regulated issuer — the agent flags the *capability*, the reader judges the issuer) |

That contrast is the point: grounded, traceable, un-opinionated data. A clean score is not a safety guarantee, and a flag is not an accusation.

## How it works

```
mint address / coin id
        │
        ├─ CoinGecko API ── resolve mint → coin · market data · 7-day history
        │                    · category comparables · (optional) Onchain pools
        ├─ Solana RPC ───── mint account (mint/freeze authority, supply)
        │                    · largest token accounts (holder concentration)
        ▼
deterministic risk rules → flags with evidence → score → memo (.md/.json/.html)
```

1. **Resolves** your input: a base58 mint → CoinGecko coin via `/coins/solana/contract/{address}`; or accepts a CoinGecko id directly. Works for any SPL mint, including long-tail tokens CoinGecko hasn't indexed — resolution failure is reported honestly and the Solana checks still run.
2. **Gathers CoinGecko data**: coin detail + market data, 7-day price history (→ volatility & drawdown), and same-category comparables (category names are mapped to real category ids via `/coins/categories/list` — e.g. "Meme" → `meme-token`).
3. **Gathers Solana data** (public mainnet JSON-RPC): `getAccountInfo` on the mint (mint authority, freeze authority, decimals, true on-chain supply) and `getTokenLargestAccounts` (holder concentration).
4. **Optionally** pulls CoinGecko **Onchain API** pool data (`/onchain/networks/solana/tokens/{address}/info` + `/pools`) when an API key is provided.
5. **Scores & writes** the memo: risk flags with evidence, a deterministic score, and a Sources section listing every URL used.

### Scoring rules (deterministic — same data, same score)

`score = max(0, 100 − 30 × HIGH flags − 12 × MEDIUM flags)`

| Level | Rule | Source |
|---|---|---|
| 🔴 HIGH | Mint authority still live — new supply can be minted | Solana RPC `getAccountInfo` |
| 🔴 HIGH | Freeze authority live — holder accounts can be frozen | Solana RPC `getAccountInfo` |
| 🔴 HIGH | Top-10 accounts hold > 50% of supply | Solana RPC `getTokenLargestAccounts` |
| 🟡 MEDIUM | Top-10 accounts hold > 25% of supply | Solana RPC `getTokenLargestAccounts` |
| 🟡 MEDIUM | 24h volume < 1% of market cap — thin trading | CoinGecko `market_data` |
| 🟡 MEDIUM | Price > 30% below its 7-day high — sharp drawdown | CoinGecko `market_chart` |
| 🟡 MEDIUM | No market cap reported — valuation unknown | CoinGecko `market_data` |

Every flag in a memo cites its evidence (e.g. `mintAuthority = null (Solana RPC getAccountInfo)`), and checks that pass are reported as OK flags too — so you can see what was actually verified, not just what failed.

## Why

Long-tail Solana tokens are where most retail losses happen: mint authority still live, freeze authority still live, three wallets holding 60% of supply, $400 of daily volume against a $2M "market cap". None of that is hidden — it's just scattered across an API and an RPC node. This agent does the boring 10 minutes of checking for you, in seconds, and shows its work.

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

**Static demo page** (the two example memos, no server): [**live on GitHub Pages**](https://tegoons.github.io/longtail-due-diligence-agent/), or open [`demo/index.html`](demo/index.html) in a browser. Regenerate it with `node src/build-demo.js`.

### Optional: CoinGecko API key (enables Onchain pool data)

```bash
cp .env.example .env   # then fill in, or export in your shell
export COINGECKO_API_KEY=<your key>          # free Demo key works
export COINGECKO_KEY_TYPE=demo               # or "pro" for a Pro/Analyst key
```

Hackathon builders: the complimentary Analyst key (claim form closes **12 Dec 2026, 23:59 UTC**, access until 31 Dec) also works — set `COINGECKO_KEY_TYPE=pro`. **Never commit a real key** (hackathon rule: leaked keys disqualify an entry).

Known limitation: the public Solana RPC cluster rate-limits `getTokenLargestAccounts` per-method (`429 Too many requests for a specific RPC call`); the agent retries across public endpoints and, when still limited, says so in the memo's Notes instead of inventing holder numbers. With any non-public RPC endpoint (`SOLANA_RPC_URL`) the section populates.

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
- Read-only: no wallet, no funds, no signing — a research/monitoring agent.

## Built during the hackathon

This is a **brand-new project created for this hackathon** (first commit December 2026, inside the 1–15 Dec build window). Nothing here is prior work; there is no existing project being re-entered. Everything — agent, scoring rules, demo page, examples — was built from 1 Dec onwards for Long Tail, AI Agents track. One project, one track.

## Project layout

```
src/agent.js        the agent (zero dependencies, Node >= 18)
src/build-demo.js   builds demo/index.html from the example memo JSONs
examples/           real generated memos (BONK + USDC: .md / .json / .html)
demo/index.html     static demo page generated from the examples
docs/               GitHub Pages copy of the demo + screenshots
.env.example        optional API key / RPC config template
```

## Screenshots

![BONK memo](docs/screenshot-memo-bonk.png)

## Roadmap ideas

- CoinGecko Onchain megafilter new-pool scout mode (daily brief)
- Holder history over time (CoinGecko holder chart data with Analyst key)
- Telegram/X posting of memos on demand

## Disclaimer

Not financial advice. The agent summarises public data with deterministic rules; a clean score is not a safety guarantee, and a flag is not an accusation (see the USDC example). Verify before acting.

*Market data powered by CoinGecko API.*
