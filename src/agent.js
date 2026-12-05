#!/usr/bin/env node
/**
 * LongTail Due-Diligence Agent
 * CoinGecko x Superteam "Long Tail" Hackathon — AI Agents track
 *
 * Input : a Solana mint address (base58) OR a CoinGecko coin id (e.g. "solana")
 * Output: a grounded due-diligence memo (Markdown + JSON + standalone HTML)
 *         where every figure carries the URL it came from.
 *
 * Data sources (all free, no key required for the core path):
 *  - CoinGecko public REST API v3          https://api.coingecko.com/api/v3
 *  - CoinGecko Onchain API (optional, only if COINGECKO_API_KEY is set)
 *  - Solana mainnet JSON-RPC (public)      https://api.mainnet-beta.solana.com
 *
 * No dependencies. Node >= 18 (global fetch).
 */
'use strict';

const CG = 'https://api.coingecko.com/api/v3';
const CG_ONCHAIN = CG + '/onchain';
const SOLANA_RPC = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const API_KEY = process.env.COINGECKO_API_KEY || '';
const KEY_TYPE = (process.env.COINGECKO_KEY_TYPE || 'demo').toLowerCase(); // demo | pro

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fmtUSD = (n) => {
  if (n === null || n === undefined || isNaN(n)) return 'n/a';
  const v = Number(n);
  if (v !== 0 && Math.abs(v) < 0.1)
    return '$' + v.toLocaleString('en-US', { maximumSignificantDigits: 5, minimumSignificantDigits: 2 });
  return '$' + v.toLocaleString('en-US', { maximumFractionDigits: 2 });
};
const fmtPct = (n) =>
  n === null || n === undefined || isNaN(n) ? 'n/a' : (Number(n) >= 0 ? '+' : '') + Number(n).toFixed(2) + '%';
const fmtNum = (n) =>
  n === null || n === undefined || isNaN(n) ? 'n/a' : Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });

let lastCall = 0;
async function throttle() {
  const wait = Math.max(0, 1600 - (Date.now() - lastCall));
  if (wait) await sleep(wait);
  lastCall = Date.now();
}

async function cgGet(path, { onchain = false } = {}) {
  const url = (onchain ? CG_ONCHAIN : CG) + path;
  for (let attempt = 0; attempt < 4; attempt++) {
    await throttle();
    const headers = { accept: 'application/json', 'User-Agent': 'longtail-diligence-agent/1.0' };
    if (API_KEY) headers[KEY_TYPE === 'pro' ? 'x-cg-pro-api-key' : 'x-cg-demo-api-key'] = API_KEY;
    const res = await fetch(url, { headers });
    if (res.status === 429) {
      await sleep(5000 * (attempt + 1));
      continue;
    }
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      const err = new Error(`CoinGecko ${res.status} for ${path}: ${body.slice(0, 200)}`);
      err.status = res.status;
      throw err;
    }
    return { data: await res.json(), url };
  }
  throw new Error(`CoinGecko rate-limited (429) after retries: ${path}`);
}

const RPC_FALLBACKS = [SOLANA_RPC, 'https://solana-rpc.publicnode.com', 'https://solana.drpc.org'];
async function solanaRpc(method, params) {
  let res;
  let lastStatus = 0;
  outer: for (const endpoint of RPC_FALLBACKS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      });
      lastStatus = res.status;
      if (res.status !== 429) break outer;
      await sleep(3000 * (attempt + 1));
    }
  }
  if (!res.ok) throw new Error(`Solana RPC ${lastStatus} for ${method}`);
  const json = await res.json();
  if (json.error) throw new Error(`Solana RPC error ${method}: ${JSON.stringify(json.error).slice(0, 200)}`);
  return { data: json.result, url: SOLANA_RPC + ' #' + method };
}

const isMint = (s) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);

/** Resolve user input to { coinId, mint } using CoinGecko + (for mints) the contract endpoint. */
async function resolveInput(input, sources) {
  let coinId = null;
  let mint = null;
  if (isMint(input)) {
    mint = input;
    try {
      const r = await cgGet(`/coins/solana/contract/${mint}`);
      coinId = r.data.id;
      sources.push({ figure: 'Mint -> CoinGecko coin id resolution', url: r.url, value: coinId });
    } catch (e) {
      // Long-tail token not indexed by CoinGecko's coin list: we can still
      // analyse it from Solana RPC + onchain endpoints. coinId stays null.
      sources.push({ figure: 'Mint -> CoinGecko coin id resolution', url: `${CG}/coins/solana/contract/${mint}`, value: `not indexed (${e.status || 'error'})` });
    }
  } else {
    coinId = input.toLowerCase();
  }
  return { coinId, mint };
}

async function main() {
  const args = process.argv.slice(2);
  const input = args.find((a) => !a.startsWith('--'));
  const outIdx = args.indexOf('--out');
  const outDir = outIdx >= 0 ? args[outIdx + 1] : '.';
  if (!input) {
    console.error('Usage: node src/agent.js <solana-mint-address | coingecko-coin-id> [--out <dir>]');
    process.exit(2);
  }

  const sources = [];
  const notes = [];
  const { coinId, mint: inputMint } = await resolveInput(input, sources);
  let mint = inputMint;

  // ---------- CoinGecko: coin detail + market data ----------
  let coin = null;
  let md = null;
  if (coinId) {
    const r = await cgGet(
      `/coins/${coinId}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`
    );
    coin = r.data;
    md = coin.market_data || {};
    sources.push({ figure: 'Coin identity, categories, market data', url: r.url, value: coinId });
    if (!mint && coin.platforms && coin.platforms.solana) mint = coin.platforms.solana;
    if (!mint && coin.detail_platforms && coin.detail_platforms.solana && coin.detail_platforms.solana.contract_address)
      mint = coin.detail_platforms.solana.contract_address;
  }

  // ---------- CoinGecko: 7d price history -> realised volatility / drawdown ----------
  let history = null;
  if (coinId) {
    try {
      const r = await cgGet(`/coins/${coinId}/market_chart?vs_currency=usd&days=7`);
      const prices = (r.data.prices || []).map((p) => p[1]).filter((n) => n > 0);
      if (prices.length > 2) {
        const rets = [];
        for (let i = 1; i < prices.length; i++) rets.push(Math.log(prices[i] / prices[i - 1]));
        const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
        const variance = rets.reduce((a, b) => a + (b - mean) ** 2, 0) / rets.length;
        const peak = Math.max(...prices);
        const last = prices[prices.length - 1];
        history = {
          points: prices.length,
          volatilityPerStepPct: Math.sqrt(variance) * 100,
          drawdownFrom7dHighPct: ((last - peak) / peak) * 100,
          high7d: peak,
          low7d: Math.min(...prices),
        };
        sources.push({ figure: '7d price history, volatility, drawdown', url: r.url, value: `${prices.length} points` });
      }
    } catch (e) {
      notes.push(`Price history unavailable: ${e.message}`);
    }
  }

  // ---------- CoinGecko: same-category comparables ----------
  let peers = [];
  let category = null;
  // Map the coin's category *names* to real CoinGecko category *ids* via
  // /coins/categories/list (names and ids differ, e.g. "Meme" -> "meme-token",
  // "Solana Meme" -> "solana-meme-coins"). Guessing slugs 404s.
  let catIdByName = {};
  try {
    const cl = await cgGet('/coins/categories/list');
    for (const c of cl.data || []) catIdByName[(c.name || '').toLowerCase()] = c.category_id;
    sources.push({ figure: 'Category id mapping (CoinGecko categories list)', url: cl.url, value: `${Object.keys(catIdByName).length} categories` });
  } catch (e) {
    notes.push(`Categories list unavailable: ${e.message}`);
  }
  const candidateCats = ((coin && coin.categories) || []).filter((c) => c && !/portfolio|index|holdings|ecosystem/i.test(c));
  for (const cand of candidateCats.slice(0, 4)) {
    try {
      const slug = catIdByName[cand.toLowerCase()] || cand.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const r = await cgGet(`/coins/markets?vs_currency=usd&category=${encodeURIComponent(slug)}&order=market_cap_desc&per_page=5&page=1`);
      if (Array.isArray(r.data) && r.data.length) {
        category = cand;
        peers = r.data.map((p) => ({ id: p.id, symbol: (p.symbol || '').toUpperCase(), price: p.current_price, marketCap: p.market_cap, change24h: p.price_change_percentage_24h }));
        sources.push({ figure: `Same-category comparables (${category})`, url: r.url, value: peers.map((p) => p.id).join(', ') });
        break;
      }
    } catch (e) {
      notes.push(`Category "${cand}" has no CoinGecko markets category (${e.status || 'error'}), trying next.`);
    }
  }

  // ---------- CoinGecko Onchain (optional, needs API key) ----------
  let onchain = null;
  if (mint) {
    if (API_KEY) {
      try {
        const info = await cgGet(`/networks/solana/tokens/${mint}/info`, { onchain: true });
        let pools = null;
        try {
          const pr = await cgGet(`/networks/solana/tokens/${mint}/pools?page=1`, { onchain: true });
          pools = (pr.data.data || []).slice(0, 5).map((p) => ({
            name: p.attributes && p.attributes.name,
            reserveUsd: p.attributes && p.attributes.reserve_in_usd,
            volume24h: p.attributes && p.attributes.volume_usd && p.attributes.volume_usd.h24,
          }));
          sources.push({ figure: 'Onchain top pools (CoinGecko Onchain API)', url: pr.url, value: `${pools.length} pools` });
        } catch (e) { notes.push(`Onchain pools unavailable: ${e.message}`); }
        onchain = { tokenInfo: info.data && info.data.data && info.data.data.attributes, pools };
        sources.push({ figure: 'Onchain token info (CoinGecko Onchain API)', url: info.url, value: mint });
      } catch (e) {
        notes.push(`Onchain token info unavailable: ${e.message}`);
      }
    } else {
      notes.push('CoinGecko Onchain endpoints require an API key (returned 401 without one in our tests on 5 Dec 2026). Set COINGECKO_API_KEY (free Demo key, or the complimentary Analyst key from the hackathon form) to enable pool-level data. Core memo below uses the keyless public API + Solana RPC.');
    }
  }

  // ---------- Solana RPC: mint authority / freeze / supply / holder concentration ----------
  let mintInfo = null;
  let holders = null;
  if (mint) {
    try {
      const acc = await solanaRpc('getAccountInfo', [mint, { encoding: 'jsonParsed' }]);
      const info = acc.data && acc.data.value && acc.data.value.data && acc.data.value.data.parsed && acc.data.value.data.parsed.info;
      if (info) {
        mintInfo = {
          mintAuthority: info.mintAuthority || null,
          freezeAuthority: info.freezeAuthority || null,
          decimals: info.decimals,
          supplyRaw: info.supply,
          supply: Number(info.supply) / 10 ** info.decimals,
          program: acc.data.value.data.program,
        };
        sources.push({ figure: 'Mint authority, freeze authority, decimals, supply (Solana RPC)', url: acc.url, value: mint });
      }
    } catch (e) {
      notes.push(`Solana mint info unavailable: ${e.message}`);
    }
    try {
      const largest = await solanaRpc('getTokenLargestAccounts', [mint]);
      const list = (largest.data && largest.data.value) || [];
      if (list.length && mintInfo && mintInfo.supply > 0) {
        const amounts = list.map((a) => Number(a.uiAmount || 0));
        const top1 = amounts[0] || 0;
        const top10 = amounts.slice(0, 10).reduce((a, b) => a + b, 0);
        holders = {
          accountsReturned: list.length,
          top1Pct: (top1 / mintInfo.supply) * 100,
          top10Pct: (top10 / mintInfo.supply) * 100,
          topAccounts: list.slice(0, 5).map((a) => ({ address: a.address, pct: (Number(a.uiAmount || 0) / mintInfo.supply) * 100 })),
        };
        sources.push({ figure: 'Largest token accounts / holder concentration (Solana RPC)', url: largest.url, value: `${list.length} accounts` });
      }
    } catch (e) {
      notes.push(`Holder concentration unavailable: ${e.message}`);
    }
  }

  // ---------- Risk flags + score (deterministic, every rule cites its data) ----------
  const flags = [];
  if (mintInfo) {
    if (mintInfo.mintAuthority) flags.push({ level: 'HIGH', flag: 'Mint authority is still live — new supply can be minted', evidence: `mintAuthority = ${mintInfo.mintAuthority} (Solana RPC getAccountInfo)` });
    else flags.push({ level: 'OK', flag: 'Mint authority is null — supply cannot be increased by a mint key', evidence: 'mintAuthority = null (Solana RPC getAccountInfo)' });
    if (mintInfo.freezeAuthority) flags.push({ level: 'HIGH', flag: 'Freeze authority is live — holder accounts can be frozen', evidence: `freezeAuthority = ${mintInfo.freezeAuthority} (Solana RPC getAccountInfo)` });
    else flags.push({ level: 'OK', flag: 'Freeze authority is null — accounts cannot be frozen by an authority', evidence: 'freezeAuthority = null (Solana RPC getAccountInfo)' });
  }
  if (holders) {
    if (holders.top10Pct > 50) flags.push({ level: 'HIGH', flag: `Top 10 accounts hold ${holders.top10Pct.toFixed(1)}% of supply — concentrated`, evidence: 'Solana RPC getTokenLargestAccounts' });
    else if (holders.top10Pct > 25) flags.push({ level: 'MEDIUM', flag: `Top 10 accounts hold ${holders.top10Pct.toFixed(1)}% of supply`, evidence: 'Solana RPC getTokenLargestAccounts' });
    else flags.push({ level: 'OK', flag: `Top 10 accounts hold ${holders.top10Pct.toFixed(1)}% of supply — broadly distributed at account level`, evidence: 'Solana RPC getTokenLargestAccounts' });
  }
  if (md && md.total_volume && md.market_cap && md.market_cap.usd) {
    const ratio = md.total_volume.usd / md.market_cap.usd;
    if (ratio < 0.01) flags.push({ level: 'MEDIUM', flag: `Low turnover: 24h volume is ${(ratio * 100).toFixed(2)}% of market cap — thin trading`, evidence: 'CoinGecko market_data total_volume / market_cap' });
    else flags.push({ level: 'OK', flag: `24h volume is ${(ratio * 100).toFixed(2)}% of market cap`, evidence: 'CoinGecko market_data total_volume / market_cap' });
  }
  if (history && history.drawdownFrom7dHighPct < -30)
    flags.push({ level: 'MEDIUM', flag: `Price is ${history.drawdownFrom7dHighPct.toFixed(1)}% below its 7d high — sharp recent drawdown`, evidence: 'CoinGecko market_chart 7d' });
  if (md && md.market_cap && (md.market_cap.usd === null || md.market_cap.usd === 0))
    flags.push({ level: 'MEDIUM', flag: 'No market cap reported by CoinGecko — treat valuation as unknown', evidence: 'CoinGecko market_data' });

  const high = flags.filter((f) => f.level === 'HIGH').length;
  const med = flags.filter((f) => f.level === 'MEDIUM').length;
  const score = Math.max(0, 100 - high * 30 - med * 12);
  const verdict = high > 0 ? 'CAUTION — structural risk flags present' : med > 1 ? 'WATCH — no structural red flags, but market risks present' : 'NO STRUCTURAL RED FLAGS FOUND — market risk still applies';

  const name = coin ? `${coin.name} (${(coin.symbol || '').toUpperCase()})` : `Solana token ${mint}`;
  const generatedAt = new Date().toISOString();

  const memo = {
    project: 'LongTail Due-Diligence Agent',
    generatedAt,
    input,
    token: { name, coinGeckoId: coinId, mint, categories: (coin && coin.categories) || [] },
    market: md
      ? {
          priceUsd: md.current_price && md.current_price.usd,
          marketCapUsd: md.market_cap && md.market_cap.usd,
          fdvUsd: md.fully_diluted_valuation && md.fully_diluted_valuation.usd,
          volume24hUsd: md.total_volume && md.total_volume.usd,
          change24hPct: md.price_change_percentage_24h,
          change7dPct: md.price_change_percentage_7d,
          athUsd: md.ath && md.ath.usd,
          athChangePct: md.ath_change_percentage && md.ath_change_percentage.usd,
          circulatingSupply: md.circulating_supply,
          totalSupply: md.total_supply,
          maxSupply: md.max_supply,
        }
      : null,
    history,
    peers,
    onchain,
    solana: { mintInfo, holders },
    flags,
    score,
    verdict,
    sources,
    notes,
    attribution: 'Market data powered by CoinGecko API. On-chain mint & holder data from Solana mainnet JSON-RPC.',
  };

  // ---------- Render Markdown ----------
  const L = [];
  L.push(`# Due-Diligence Memo — ${name}`);
  L.push('');
  L.push(`_Generated ${generatedAt} by LongTail Due-Diligence Agent. Every figure below is traceable to the source URL listed in §Sources._`);
  L.push('');
  L.push(`**Verdict:** ${verdict}  `);
  L.push(`**Risk score:** ${score}/100 (100 = no flags found; deterministic rules, see §Risk flags)`);
  L.push('');
  L.push('## Token');
  L.push(`- Name: ${name}`);
  if (coinId) L.push(`- CoinGecko ID: \`${coinId}\``);
  if (mint) L.push(`- Solana mint: \`${mint}\``);
  if (memo.token.categories.length) L.push(`- Categories: ${memo.token.categories.filter(Boolean).join(', ')}`);
  L.push('');
  if (memo.market) {
    L.push('## Market (CoinGecko)');
    L.push(`- Price: ${fmtUSD(memo.market.priceUsd)}`);
    L.push(`- Market cap: ${fmtUSD(memo.market.marketCapUsd)} · FDV: ${fmtUSD(memo.market.fdvUsd)}`);
    L.push(`- 24h volume: ${fmtUSD(memo.market.volume24hUsd)}`);
    L.push(`- Change: 24h ${fmtPct(memo.market.change24hPct)} · 7d ${fmtPct(memo.market.change7dPct)}`);
    L.push(`- ATH: ${fmtUSD(memo.market.athUsd)} (${fmtPct(memo.market.athChangePct)} from ATH)`);
    L.push(`- Supply (CoinGecko): circulating ${fmtNum(memo.market.circulatingSupply)} · total ${fmtNum(memo.market.totalSupply)} · max ${fmtNum(memo.market.maxSupply)}`);
    L.push('');
  }
  if (history) {
    L.push('## 7-day price action (CoinGecko market_chart)');
    L.push(`- Points: ${history.points} · 7d high ${fmtUSD(history.high7d)} · 7d low ${fmtUSD(history.low7d)}`);
    L.push(`- Drawdown from 7d high: ${fmtPct(history.drawdownFrom7dHighPct)} · per-step volatility: ${history.volatilityPerStepPct.toFixed(3)}%`);
    L.push('');
  }
  if (mintInfo) {
    L.push('## Solana mint (live, Solana mainnet RPC)');
    L.push(`- Program: ${mintInfo.program} · Decimals: ${mintInfo.decimals}`);
    L.push(`- Supply (on-chain): ${fmtNum(mintInfo.supply)}`);
    L.push(`- Mint authority: ${mintInfo.mintAuthority || 'null (revoked / none)'}`);
    L.push(`- Freeze authority: ${mintInfo.freezeAuthority || 'null (revoked / none)'}`);
    L.push('');
  }
  if (holders) {
    L.push('## Holder concentration (Solana RPC, largest accounts)');
    L.push(`- Top 1 account: ${holders.top1Pct.toFixed(2)}% of supply · Top 10: ${holders.top10Pct.toFixed(2)}%`);
    holders.topAccounts.forEach((a) => L.push(`  - \`${a.address}\` — ${a.pct.toFixed(2)}%`));
    L.push('_Note: largest accounts include exchange / pool / program accounts; this is account-level, not beneficial-owner, concentration._');
    L.push('');
  }
  if (peers.length) {
    L.push(`## Same-category comparables${category ? ` (${category})` : ''} (CoinGecko)`);
    peers.forEach((p) => L.push(`- ${p.symbol} — ${fmtUSD(p.price)} · mcap ${fmtUSD(p.marketCap)} · 24h ${fmtPct(p.change24h)}`));
    L.push('');
  }
  if (onchain && onchain.pools && onchain.pools.length) {
    L.push('## Top pools (CoinGecko Onchain API)');
    onchain.pools.forEach((p) => L.push(`- ${p.name || 'pool'} — reserve ${fmtUSD(Number(p.reserveUsd))} · 24h volume ${fmtUSD(Number(p.volume24h))}`));
    L.push('');
  }
  L.push('## Risk flags');
  if (!flags.length) L.push('- No data available to evaluate flags.');
  flags.forEach((f) => L.push(`- [${f.level}] ${f.flag} — _evidence: ${f.evidence}_`));
  L.push('');
  L.push('## Sources');
  sources.forEach((s) => L.push(`- ${s.figure}: ${s.url} → ${s.value}`));
  L.push('');
  if (notes.length) {
    L.push('## Notes / limitations');
    notes.forEach((n) => L.push(`- ${n}`));
    L.push('');
  }
  L.push('---');
  L.push(memo.attribution);
  L.push('Not financial advice. This memo is an automated data summary; verify before acting.');
  const mdText = L.join('\n') + '\n';

  const htmlText = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Due-Diligence Memo — ${name}</title><style>body{font-family:system-ui,sans-serif;max-width:820px;margin:2rem auto;padding:0 1rem;line-height:1.55;color:#14213d}code{background:#eef;padding:.1rem .3rem;border-radius:4px;word-break:break-all}h1{font-size:1.5rem}h2{margin-top:1.6rem;border-bottom:2px solid #8ecae6;padding-bottom:.2rem}.badge{display:inline-block;padding:.15rem .5rem;border-radius:999px;background:#ffb703;font-weight:600}</style></head><body>
<pre style="white-space:pre-wrap;font-family:inherit">${mdText.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>
</body></html>`;

  const fs = require('fs');
  const path = require('path');
  fs.mkdirSync(outDir, { recursive: true });
  const slug = (coinId || (mint ? mint.slice(0, 8) : 'token')).replace(/[^a-z0-9-]/gi, '-');
  fs.writeFileSync(path.join(outDir, `memo-${slug}.md`), mdText);
  fs.writeFileSync(path.join(outDir, `memo-${slug}.json`), JSON.stringify(memo, null, 2));
  fs.writeFileSync(path.join(outDir, `memo-${slug}.html`), htmlText);
  console.log(mdText);
  console.error(`\n[agent] Wrote memo-${slug}.{md,json,html} to ${outDir}`);
}

main().catch((e) => {
  console.error('[agent] FAILED:', e.message);
  process.exit(1);
});
