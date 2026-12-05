# Due-Diligence Memo — USDC (USDC)

_Generated 2026-12-05T19:15:13.086Z by LongTail Due-Diligence Agent. Every figure below is traceable to the source URL listed in §Sources._

**Verdict:** CAUTION — structural risk flags present  
**Risk score:** 40/100 (100 = no flags found; deterministic rules, see §Risk flags)

## Token
- Name: USDC (USDC)
- CoinGecko ID: `usd-coin`
- Solana mint: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`
- Categories: Stablecoins, USD Stablecoin, Solana Ecosystem, Avalanche Ecosystem, Polygon Ecosystem, Near Protocol Ecosystem, Arbitrum Ecosystem, Celo Ecosystem, Ethereum Ecosystem, XDC Ecosystem, Cronos Ecosystem, Algorand Ecosystem, Optimism Ecosystem, Aptos Ecosystem, ZkSync Ecosystem, Sui Ecosystem, Base Ecosystem, Injective Ecosystem, Starknet Ecosystem, Hedera Ecosystem, Stellar Ecosystem, XRP Ledger Ecosystem, X Layer Ecosystem, Hyperliquid Ecosystem, Sonic Ecosystem, Fiat-backed Stablecoin, Sei Network Ecosystem, World Chain Ecosystem, Morph L2 Ecosystem, World Liberty Financial Portfolio, Ink Ecosystem, Made in USA, Unichain Ecosystem, HyperEVM Ecosystem, Plume Network Ecosystem, Plasma Ecosystem, Monad Ecosystem, Base Native, MiCA-Compliant Stablecoin, Arc Ecosystem, GENIUS Act Compliant Stablecoin, Pharos Ecosystem, Elysium (Kinetiq) Ecosystem

## Market (CoinGecko)
- Price: $1
- Market cap: $68,825,085,858 · FDV: $68,856,911,477
- 24h volume: $39,038,182,091
- Change: 24h +0.03% · 7d -0.03%
- ATH: $1.04 (-4.21% from ATH)
- Supply (CoinGecko): circulating 68,855,987,634.51 · total 68,887,827,543.3 · max n/a

## 7-day price action (CoinGecko market_chart)
- Points: 169 · 7d high $1 · 7d low $1
- Drawdown from 7d high: -0.10% · per-step volatility: 0.015%

## Solana mint (live, Solana mainnet RPC)
- Program: spl-token · Decimals: 6
- Supply (on-chain): 8,232,091,475.05
- Mint authority: BJE5MMbqXjVwjAF7oxwPYXnTXDyspzZyt4vwenNw5ruG
- Freeze authority: 7dGbd2QZcCKcTndnHcTL8q7SMVXAkp688NTQYwrRCrar

## Same-category comparables (Stablecoins) (CoinGecko)
- USDT — $1 · mcap $172,517,575,284 · 24h +0.03%
- USDC — $1 · mcap $68,825,085,858 · 24h +0.04%
- USDS — $1 · mcap $6,719,515,537 · 24h +0.00%
- USDE — $1 · mcap $4,811,521,361 · 24h -0.00%
- DAI — $1 · mcap $4,254,373,469 · 24h +0.01%

## Risk flags
- [HIGH] Mint authority is still live — new supply can be minted — _evidence: mintAuthority = BJE5MMbqXjVwjAF7oxwPYXnTXDyspzZyt4vwenNw5ruG (Solana RPC getAccountInfo)_
- [HIGH] Freeze authority is live — holder accounts can be frozen — _evidence: freezeAuthority = 7dGbd2QZcCKcTndnHcTL8q7SMVXAkp688NTQYwrRCrar (Solana RPC getAccountInfo)_
- [OK] 24h volume is 56.72% of market cap — _evidence: CoinGecko market_data total_volume / market_cap_

## Sources
- Mint -> CoinGecko coin id resolution: https://api.coingecko.com/api/v3/coins/solana/contract/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v → usd-coin
- Coin identity, categories, market data: https://api.coingecko.com/api/v3/coins/usd-coin?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false → usd-coin
- 7d price history, volatility, drawdown: https://api.coingecko.com/api/v3/coins/usd-coin/market_chart?vs_currency=usd&days=7 → 169 points
- Category id mapping (CoinGecko categories list): https://api.coingecko.com/api/v3/coins/categories/list → 859 categories
- Same-category comparables (Stablecoins): https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=stablecoins&order=market_cap_desc&per_page=5&page=1 → tether, usd-coin, usds, ethena-usde, dai
- Mint authority, freeze authority, decimals, supply (Solana RPC): https://api.mainnet-beta.solana.com #getAccountInfo → EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v

## Notes / limitations
- CoinGecko Onchain endpoints require an API key (returned 401 without one in our tests on 5 Dec 2026). Set COINGECKO_API_KEY (free Demo key, or the complimentary Analyst key from the hackathon form) to enable pool-level data. Core memo below uses the keyless public API + Solana RPC.
- Holder concentration unavailable: Solana RPC 403 for getTokenLargestAccounts

---
Market data powered by CoinGecko API. On-chain mint & holder data from Solana mainnet JSON-RPC.
Not financial advice. This memo is an automated data summary; verify before acting.
