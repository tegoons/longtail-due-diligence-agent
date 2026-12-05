# Build-in-public X thread — DRAFT ONLY, do not auto-post

**Post 1/**
Building for the @coingecko_api × @superteam Long Tail hackathon 🦎

LongTail Due-Diligence Agent: paste a Solana mint address → get a due-diligence memo where every number links to its source.

Mint/freeze authority, holder concentration, liquidity, drawdown — checked in seconds, not 10 minutes of tab-juggling.

**Post 2/**
How it works:
• CoinGecko API resolves the mint, pulls market data, 7d history + same-category comparables
• Solana mainnet RPC reads the mint account + largest holders live
• Deterministic rules turn that into risk flags + a 0–100 score
Zero dependencies. No API key needed for the core path.

**Post 3/**
Real runs:
🦎 BONK — 100/100. Mint & freeze authority revoked on-chain.
⚠️ USDC (Solana) — 40/100. Mint & freeze authority live (normal for a regulated issuer — the agent flags capabilities, humans judge issuers).

Same agent, opposite results. That's grounded data doing its job.

**Post 4/**
Code + full memos + live demo:
https://github.com/tegoons/longtail-due-diligence-agent
Demo: https://tegoons.github.io/longtail-due-diligence-agent/

Built solo for the AI Agents track. Market data powered by CoinGecko API.
