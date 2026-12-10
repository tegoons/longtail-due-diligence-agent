#!/usr/bin/env node
/** Build the static demo page (demo/index.html) from the example memo JSONs
 *  in examples/. No server needed: open the file or serve the folder. */
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const exDir = path.join(root, 'examples');
const files = fs.readdirSync(exDir).filter((f) => f.startsWith('memo-') && f.endsWith('.json'));
if (!files.length) { console.error('No example memos found. Run the agent first.'); process.exit(1); }
const memos = files.map((f) => JSON.parse(fs.readFileSync(path.join(exDir, f), 'utf8')));
const esc = (s) => String(s ?? 'n/a').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const usd = (n) => (n === null || n === undefined ? 'n/a' : '$' + Number(n).toLocaleString('en-US', { maximumSignificantDigits: 5 }));
const cards = memos.map((m) => {
  const flags = m.flags.map((f) => `<li><span class="lvl ${f.level.toLowerCase()}">${f.level}</span> ${esc(f.flag)}</li>`).join('');
  const peers = (m.peers || []).map((p) => `<tr><td>${esc(p.symbol)}</td><td>${usd(p.price)}</td><td>${usd(p.marketCap)}</td><td>${p.change24h?.toFixed(2)}%</td></tr>`).join('');
  const holders = m.solana && m.solana.holders
    ? `<p>Top-1 account: <b>${m.solana.holders.top1Pct.toFixed(2)}%</b> of supply · Top-10: <b>${m.solana.holders.top10Pct.toFixed(2)}%</b></p>` : '<p>Holder data: see memo notes.</p>';
  return `<section class="card">
  <h2>${esc(m.token.name)}</h2>
  <p class="mint">Mint: <code>${esc(m.token.mint)}</code></p>
  <p><span class="score">Risk score ${m.score}/100</span> — ${esc(m.verdict)}</p>
  <div class="grid">
    <div><h3>Market (CoinGecko)</h3>
      <p>Price ${usd(m.market?.priceUsd)} · MCap ${usd(m.market?.marketCapUsd)} · 24h vol ${usd(m.market?.volume24hUsd)}<br>
      24h ${m.market?.change24hPct?.toFixed(2)}% · 7d ${m.market?.change7dPct?.toFixed(2)}% · ATH ${usd(m.market?.athUsd)}</p></div>
    <div><h3>Solana mint (live RPC)</h3>
      <p>Mint authority: <b>${esc(m.solana?.mintInfo?.mintAuthority || 'null')}</b><br>
      Freeze authority: <b>${esc(m.solana?.mintInfo?.freezeAuthority || 'null')}</b><br>
      Decimals: ${esc(m.solana?.mintInfo?.decimals)} · On-chain supply: ${esc(m.solana?.mintInfo?.supply?.toLocaleString('en-US'))}</p>
      ${holders}</div>
  </div>
  <h3>Risk flags</h3><ul>${flags}</ul>
  ${peers ? `<h3>Same-category comparables (CoinGecko)</h3><table><tr><th>Symbol</th><th>Price</th><th>MCap</th><th>24h</th></tr>${peers}</table>` : ''}
  <p class="src">Full memo with source URLs: <a href="https://github.com/tegoons/longtail-due-diligence-agent/blob/main/examples/memo-${esc(m.token.coinGeckoId || 'token')}.md">examples/memo-${esc(m.token.coinGeckoId || 'token')}.md</a> · Generated ${esc(m.generatedAt)}</p>
</section>`;
}).join('\n');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>LongTail Due-Diligence Agent — Demo</title>
<style>body{font-family:system-ui,sans-serif;background:#0b1220;color:#e6edf3;margin:0;padding:2rem 1rem}main{max-width:900px;margin:auto}
h1{font-size:1.7rem}.sub{color:#9fb3c8}.card{background:#121c30;border:1px solid #24344f;border-radius:12px;padding:1.2rem 1.4rem;margin:1.2rem 0}
code{background:#1c2a44;padding:.1rem .35rem;border-radius:4px;word-break:break-all}.grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem}@media(max-width:640px){.grid{grid-template-columns:1fr}}
.score{background:#ffb703;color:#111;padding:.15rem .55rem;border-radius:999px;font-weight:700}.lvl{font-weight:700;padding:.05rem .4rem;border-radius:4px}
.lvl.high{background:#d90429;color:#fff}.lvl.medium{background:#ffb703;color:#111}.lvl.ok{background:#2a9d8f;color:#fff}
table{border-collapse:collapse}td,th{border-bottom:1px solid #24344f;padding:.3rem .6rem;text-align:left}.src,.mint{color:#9fb3c8;font-size:.9rem}
a{color:#7cc4ff}.nav{margin:.6rem 0 0}.nav a{display:inline-block;background:#1c2a44;border:1px solid #2e4468;border-radius:999px;padding:.35rem .9rem;margin:0 .4rem .4rem 0;text-decoration:none;font-weight:600}
.how{background:#121c30;border:1px solid #24344f;border-radius:12px;padding:1rem 1.4rem;margin:1.2rem 0}.how li{margin:.3rem 0}</style></head>
<body><main>
<h1>🦎 LongTail Due-Diligence Agent</h1>
<p class="sub"><b>Paste a Solana mint address → get a due-diligence memo in seconds.</b> The agent pulls live market data from the
<b>CoinGecko API</b> and live mint/holder data from <b>Solana mainnet RPC</b>, applies deterministic risk rules, and writes a memo where
<b>every number links to its source</b>. Built for the CoinGecko × Superteam <b>Long Tail</b> hackathon (AI Agents track) by
<a href="https://x.com/Tegoonsz">@Tegoonsz</a>. The cards below are generated from real runs of the CLI agent.</p>
<p class="nav"><a href="https://github.com/tegoons/longtail-due-diligence-agent">GitHub repo</a><a href="https://youtube.com/shorts/20gBEt4RKbw">Demo video (1:49)</a><a href="https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data/">Superteam submission</a></p>
<div class="how"><h3>How it works</h3><ol>
<li><b>Resolve</b> — mint address → CoinGecko coin via <code>/coins/solana/contract/{mint}</code> (or pass a coin id directly).</li>
<li><b>Gather</b> — CoinGecko market data, 7-day history, same-category comparables; Solana RPC mint account (mint/freeze authority, supply) + largest token accounts (holder concentration).</li>
<li><b>Score</b> — deterministic rules: <code>score = max(0, 100 − 30×HIGH − 12×MEDIUM)</code>. HIGH = live mint authority, live freeze authority, top-10 accounts &gt;50% of supply. MEDIUM = top-10 &gt;25%, 24h volume &lt;1% of mcap, &gt;30% below 7-day high, no mcap reported.</li>
<li><b>Write</b> — memo in Markdown / JSON / HTML with flags, evidence, and a Sources section listing every URL used. No invented numbers.</li>
</ol>
<p class="sub">BONK scores <b>100/100</b> (mint &amp; freeze authority revoked on-chain); USDC-on-Solana scores <b>40/100</b> because its issuer retains both authorities — the agent flags capabilities, humans judge issuers.</p></div>
${cards}
<p class="sub">Run it yourself (Node ≥ 18, zero dependencies, no API key needed):<br>
<code>git clone https://github.com/tegoons/longtail-due-diligence-agent.git</code><br>
<code>node src/agent.js &lt;solana-mint | coingecko-id&gt; --out examples</code><br><br>
<a href="https://github.com/tegoons/longtail-due-diligence-agent">← Back to the GitHub repo</a><br>
Market data powered by CoinGecko API · On-chain data from Solana mainnet JSON-RPC · Not financial advice.</p>
</main></body></html>`;
fs.mkdirSync(path.join(root, 'demo'), { recursive: true });
fs.writeFileSync(path.join(root, 'demo', 'index.html'), html);
console.log(`Wrote demo/index.html with ${memos.length} memo(s).`);
