# Demo video script — LongTail Due-Diligence Agent (target 2:30, hard max 3:00)

Format: screen recording (terminal + browser). English voiceover or captions.
Assets ready: `docs/screenshot-demo.png`, `docs/screenshot-memo-bonk.png`, live demo page, two real example memos.

| # | Time | Screen | Narration (EN) |
|---|---|---|---|
| 1 | 0:00–0:15 | Title slide / demo page hero | "Every week, Solana users buy long-tail tokens nobody has checked. The warning signs are public — they're just scattered. This is LongTail Due-Diligence Agent: paste a mint address, get a sourced due-diligence memo in seconds." |
| 2 | 0:15–0:45 | Terminal: run `node src/agent.js DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 --out examples` | "I give the agent BONK's mint address. It resolves the mint through CoinGecko, pulls market data, seven days of price history and same-category comparables — then reads the mint account straight from Solana mainnet." |
| 3 | 0:45–1:20 | Open `examples/memo-bonk.md`, scroll Market → Solana mint → Risk flags | "The memo: price, market cap, drawdown — all from CoinGecko. On-chain: mint authority null, freeze authority null, real supply from RPC. Risk flags cite their evidence, and the Sources section links every number to the exact API call behind it. BONK scores one hundred out of one hundred — no structural red flags." |
| 4 | 1:20–1:55 | Terminal: run the USDC mint `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`; open memo | "Now USDC on Solana. Same agent — very different result. Mint and freeze authority are live, so it scores forty. That's correct for a regulated issuer: the agent flags capabilities, humans judge issuers. No invented numbers, ever — if an endpoint is rate-limited, the memo says so instead of guessing." |
| 5 | 1:55–2:20 | Browser: demo page (GitHub Pages), scroll both cards | "Everything runs keyless on the free CoinGecko API plus public Solana RPC — zero dependencies, just Node. Add a CoinGecko key and it also pulls Onchain API pool data. The demo page is generated from these exact runs." |
| 6 | 2:20–2:30 | GitHub repo page | "Code, README and full example memos are public on GitHub. LongTail Due-Diligence Agent — built for the CoinGecko and Superteam Long Tail hackathon. Market data powered by CoinGecko API." |

## Recording notes
- Pre-run both commands once before recording (CoinGecko public rate limits); during recording the runs take ~10–70s each — speed up terminal footage 4–8× or cut to the memo.
- Keep the two mint addresses on screen in a notes file to paste, don't type them.
- Upload: YouTube (unlisted is fine — "viewable by anyone with the link") or Loom; paste the link into `SUBMISSION.md` and the Superteam form.
