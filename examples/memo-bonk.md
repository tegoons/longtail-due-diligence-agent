# Due-Diligence Memo — Bonk (BONK)

_Generated 2026-12-05T19:14:00.610Z by LongTail Due-Diligence Agent. Every figure below is traceable to the source URL listed in §Sources._

**Verdict:** NO STRUCTURAL RED FLAGS FOUND — market risk still applies  
**Risk score:** 100/100 (100 = no flags found; deterministic rules, see §Risk flags)

## Token
- Name: Bonk (BONK)
- CoinGecko ID: `bonk`
- Solana mint: `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263`
- Categories: BNB Chain Ecosystem, Solana Ecosystem, Polygon Ecosystem, Meme, Arbitrum Ecosystem, Ethereum Ecosystem, Aptos Ecosystem, Dog-Themed, Solana Meme, Neon Ecosystem, GMCI Meme Index, GMCI Index, Made in USA, Unichain Ecosystem, Coinbase 50 Index, 4chan-Themed

## Market (CoinGecko)
- Price: $0.0000017
- Market cap: $149,572,690 · FDV: $149,572,690
- 24h volume: $39,191,274
- Change: 24h -13.18% · 7d -18.20%
- ATH: $0.00005825 (-97.08% from ATH)
- Supply (CoinGecko): circulating 87,994,263,048,727 · total 87,994,263,048,729 · max 87,995,282,867,000.55

## 7-day price action (CoinGecko market_chart)
- Points: 169 · 7d high $0.0000022326 · 7d low $0.0000016326
- Drawdown from 7d high: -23.78% · per-step volatility: 1.368%

## Solana mint (live, Solana mainnet RPC)
- Program: spl-token · Decimals: 5
- Supply (on-chain): 87,994,263,045,841.81
- Mint authority: null (revoked / none)
- Freeze authority: null (revoked / none)

## Same-category comparables (Meme) (CoinGecko)
- DOGE — $0.043412 · mcap $6,815,262,150 · 24h -20.27%
- SHIB — $0.00000291 · mcap $1,715,101,641 · 24h -12.35%
- PEPE — $0.00000296 · mcap $1,248,762,502 · 24h -6.27%
- M — $0.45 · mcap $1,040,573,382 · 24h -23.18%
- 币安人生 — $0.48 · mcap $477,365,207 · 24h +7.83%

## Risk flags
- [OK] Mint authority is null — supply cannot be increased by a mint key — _evidence: mintAuthority = null (Solana RPC getAccountInfo)_
- [OK] Freeze authority is null — accounts cannot be frozen by an authority — _evidence: freezeAuthority = null (Solana RPC getAccountInfo)_
- [OK] 24h volume is 26.20% of market cap — _evidence: CoinGecko market_data total_volume / market_cap_

## Sources
- Mint -> CoinGecko coin id resolution: https://api.coingecko.com/api/v3/coins/solana/contract/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 → bonk
- Coin identity, categories, market data: https://api.coingecko.com/api/v3/coins/bonk?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false → bonk
- 7d price history, volatility, drawdown: https://api.coingecko.com/api/v3/coins/bonk/market_chart?vs_currency=usd&days=7 → 169 points
- Category id mapping (CoinGecko categories list): https://api.coingecko.com/api/v3/coins/categories/list → 859 categories
- Same-category comparables (Meme): https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=meme-token&order=market_cap_desc&per_page=5&page=1 → dogecoin, shiba-inu, pepe, memecore, bianrensheng
- Mint authority, freeze authority, decimals, supply (Solana RPC): https://api.mainnet-beta.solana.com #getAccountInfo → DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263

## Notes / limitations
- CoinGecko Onchain endpoints require an API key (returned 401 without one in our tests on 5 Dec 2026). Set COINGECKO_API_KEY (free Demo key, or the complimentary Analyst key from the hackathon form) to enable pool-level data. Core memo below uses the keyless public API + Solana RPC.
- Holder concentration unavailable: Solana RPC 403 for getTokenLargestAccounts

---
Market data powered by CoinGecko API. On-chain mint & holder data from Solana mainnet JSON-RPC.
Not financial advice. This memo is an automated data summary; verify before acting.
