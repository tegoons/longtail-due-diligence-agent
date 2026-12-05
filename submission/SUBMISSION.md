# Submission — Long Tail: AI Agents with CoinGecko Data

**Track (submit here):** Long Tail: AI Agents with Coingecko Data
https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data/
**Deadline:** 15 December 2026, 23:59 UTC (16 Dec 06:59 WIB) · **Results:** 22 Dec 2026
**Hackathon page:** https://superteam.fun/earn/hackathon/long-tail

---

## Project name

LongTail Due-Diligence Agent

## Team / X handles (field: team's names on X)

Solo builder: Tegoons Gons — X: @Tegoonsz — Superteam Earn: @Tegoonsz

## Live app / demo link (field: link to live app or demo)

https://tegoons.github.io/longtail-due-diligence-agent/
(Static demo generated from real agent runs. Full memos in the repo under `examples/`. If the Pages link is still building, use the repo link — the demo is `demo/index.html` / `docs/index.html` in the repo.)

## Public GitHub repo (field: public GitHub repo)

https://github.com/tegoons/longtail-due-diligence-agent

## Demo video (field: demo video ≤ 3 min — YouTube / Loom / X, public link)

⚠️ **TODO (user):** record using `submission/VIDEO-SCRIPT.md` (2:30 target), upload unlisted/public to YouTube or Loom, paste the link here and into the form. Screenshots + full narration script are ready; terminal footage can be a screen recording of the two commands in the script.

## Pitch — short (for the form's short description)

Paste a Solana mint address, get a due-diligence memo in seconds: live CoinGecko market data + live Solana mint/holder checks, deterministic risk flags (mint authority, freeze authority, holder concentration, turnover, drawdown), and a 0–100 risk score — with every single number linked to the exact source it came from. No invented data, ever.

## Pitch — long

Long-tail Solana tokens are where most retail losses happen, and the warning signs are public but scattered: the mint authority is still live, the freeze authority is still live, ten accounts hold most of the supply, daily volume is 0.3% of the "market cap". Checking all of that by hand means juggling CoinGecko, an explorer and an RPC node for ~10 minutes per token — so nobody does it.

LongTail Due-Diligence Agent does it autonomously in seconds. It resolves a Solana mint to a CoinGecko coin, pulls CoinGecko market data, 7-day price history and same-category comparables, reads the mint account and largest token accounts directly from Solana mainnet RPC, applies transparent deterministic risk rules, and writes a memo (Markdown / JSON / HTML) where every figure carries its source URL.

Two real runs ship in the repo: BONK scores 100/100 (mint & freeze authority revoked on-chain) while USDC-on-Solana scores 40/100 because its issuer retains mint & freeze authority — the agent flags capabilities, humans judge issuers. That's the point: grounded, traceable, un-opinionated data, produced by an agent that runs anywhere Node runs, with zero dependencies and no API key required for the core path.

## How CoinGecko API is used (field: role of the CoinGecko API)

CoinGecko API is the market-data core of the agent; no market figure comes from anywhere else:

- `GET /coins/solana/contract/{mint}` — resolves a Solana mint address to a CoinGecko coin.
- `GET /coins/{id}?market_data=true` — price, market cap, FDV, 24h volume, 24h/7d change, ATH, supply figures, categories.
- `GET /coins/{id}/market_chart?days=7` — 7-day price history → realised volatility and drawdown-from-high risk inputs.
- `GET /coins/categories/list` + `GET /coins/markets?category={id}` — same-category comparables (category names are mapped to real category ids, e.g. "Meme" → `meme-token`).
- `GET /onchain/networks/solana/tokens/{mint}/info` and `/pools` — CoinGecko Onchain API pool data (enabled when a key is set; the endpoint returns 401 without one, which we verified and documented — the core path is keyless public v3).
- Attribution ("Market data powered by CoinGecko API") is shown in every memo and on the demo page, per the CoinGecko attribution guide.

## How Solana is used (field: how the project uses Solana)

- The agent's input is a **Solana SPL mint address**; it reads the mint account live from **Solana mainnet JSON-RPC** (`getAccountInfo`, jsonParsed): mint authority, freeze authority, decimals, true on-chain supply — these drive the highest-weight risk flags.
- `getTokenLargestAccounts` → top-1 / top-10 holder concentration as a share of on-chain supply.
- It works for any SPL mint, including long-tail tokens not yet indexed by CoinGecko's coin list (resolution failure is reported honestly; the Solana checks still run).
- No wallet or funds are involved: read-only on-chain data, which the track FAQ explicitly welcomes (research/monitoring/reporting agent).

## What was built during the hackathon

Brand-new project, created from scratch inside the 1–15 Dec 2026 build window for this hackathon (AI Agents track). No prior work is being re-entered. One project, one track.

## Checklist before pressing Submit (parent agent)

- [x] Public GitHub repo live and verified
- [x] README: setup steps, .env.example, "How CoinGecko API is used", "How Solana is used", screenshots, built-from-1-Dec statement
- [x] Live demo link (GitHub Pages)
- [x] Working build a judge can run from the README (Node ≥ 18, zero dependencies)
- [ ] Demo video ≤ 3 min uploaded (user records — script ready)
- [ ] (Optional, before **12 Dec 23:59 UTC**) Claim complimentary Analyst API key via the listing's Tally form → enables Onchain pool sections + a stronger video take
- [ ] (Optional) Post build-in-public thread from `submission/X-POST-DRAFT.md` and link it
