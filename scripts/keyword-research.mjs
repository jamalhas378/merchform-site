#!/usr/bin/env node
// Free keyword research for the blog. No dependencies, no paid data.
//
//   node scripts/keyword-research.mjs                 # every seed in keyword-seeds.txt
//   node scripts/keyword-research.mjs "puff print"    # just these seeds
//   node scripts/keyword-research.mjs --json > out.json
//
// Sources, each used only if it answers:
//   Google autocomplete   what people type after a phrase           no key
//   Bing Webmaster Tools  search volume and related keywords        BING_WEBMASTER_API_KEY
//   Search Console        searches merchform.app already shows for  GSC_SERVICE_ACCOUNT_JSON
//
// Reddit is not here: it refuses anonymous API requests (403). The
// scheduled task reads Reddit through Claude's own web search instead
// (site:reddit.com "<seed>"), which also covers forums and what ranks.
//
// A source that fails (no key, rate limit, network) is reported and
// skipped; the rest still run. Bing's numbers are Bing's audience, smaller
// than Google's: use them to rank topics against each other, never quote
// them as Google volume.

import { readFileSync } from 'node:fs';
import { createSign } from 'node:crypto';

const args = process.argv.slice(2);
const asJSON = args.includes('--json');
const given = args.filter((a) => !a.startsWith('--'));
const seeds = given.length
  ? given
  : readFileSync(new URL('./keyword-seeds.txt', import.meta.url), 'utf8')
      .split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

const UA = 'merchform-site-keyword-research/1.0 (+https://merchform.app)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const notes = [];

async function getJSON(url, init = {}) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000), ...init, headers: { 'User-Agent': UA, ...(init.headers || {}) } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${new URL(url).host}`);
  return res.json();
}

// ---- Google autocomplete -------------------------------------------------
// The seed, the seed with common modifiers, and question forms. Polite: one
// request at a time with a short pause.
const MODIFIERS = ['', ' vs', ' for', ' how to', ' best', ' app', ' free', ' size'];
const PREFIXES = ['how to ', 'what is ', 'best ', 'can you '];
async function autocomplete(seed) {
  const queries = [...MODIFIERS.map((m) => seed + m), ...PREFIXES.map((p) => p + seed)];
  const out = new Set();
  for (const q of queries) {
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=${encodeURIComponent(q)}`;
    const [, list] = await getJSON(url);
    for (const s of list) if (s.toLowerCase() !== seed.toLowerCase()) out.add(s.toLowerCase());
    await sleep(150);
  }
  return [...out];
}

// ---- Bing Webmaster Tools ---------------------------------------------------
// Keyword stats and related keywords for the last ~3 months. Untested until
// a key exists: if Bing answers differently, fix it here.
const BING = process.env.BING_WEBMASTER_API_KEY;
async function bing(seed) {
  const base = 'https://ssl.bing.com/webmaster/api.svc/json';
  const end = new Date(); const start = new Date(Date.now() - 90 * 864e5);
  const d = (x) => x.toISOString().slice(0, 10);
  const q = `q=${encodeURIComponent(seed)}&country=us&language=en-US&apikey=${BING}`;
  const stats = await getJSON(`${base}/GetKeywordStats?${q}`);
  const related = await getJSON(`${base}/GetRelatedKeywords?${q}&startDate=${d(start)}&endDate=${d(end)}`);
  const impressions = (stats.d || []).reduce((n, w) => n + (w.Impressions || 0), 0);
  return {
    impressions,
    related: (related.d || []).map((k) => ({ query: k.Query, impressions: k.Impressions }))
      .sort((a, b) => b.impressions - a.impressions).slice(0, 15),
  };
}

// ---- Search Console -----------------------------------------------------------
// The last 28 days of real Google searches merchform.app appeared for. Uses a
// service account (read-only, added as a user in Search Console). GSC_SITE is
// the property: "sc-domain:merchform.app" for a domain property, or
// "https://merchform.app/" for a URL-prefix one.
async function gscToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
  })}`;
  const sig = createSign('RSA-SHA256').update(unsigned).sign(sa.private_key, 'base64url');
  const res = await getJSON('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${unsigned}.${sig}`,
  });
  return res.access_token;
}
async function searchConsole() {
  const sa = JSON.parse(process.env.GSC_SERVICE_ACCOUNT_JSON);
  const site = process.env.GSC_SITE || 'sc-domain:merchform.app';
  const token = await gscToken(sa);
  const end = new Date(Date.now() - 2 * 864e5); const start = new Date(end - 28 * 864e5);
  const d = (x) => x.toISOString().slice(0, 10);
  const data = await getJSON(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ startDate: d(start), endDate: d(end), dimensions: ['query', 'page'], rowLimit: 250 }),
  });
  return (data.rows || []).map((r) => ({
    query: r.keys[0], page: r.keys[1], clicks: r.clicks, impressions: r.impressions,
    position: Math.round(r.position * 10) / 10,
  })).sort((a, b) => b.impressions - a.impressions);
}

// ---- Run ---------------------------------------------------------------------
async function attempt(name, fn) {
  try { return await fn(); } catch (e) { notes.push(`${name}: ${e.message}`); return null; }
}

const report = { date: new Date().toISOString().slice(0, 10), seeds: [], searchConsole: null, notes };
if (process.env.GSC_SERVICE_ACCOUNT_JSON) report.searchConsole = await attempt('Search Console', searchConsole);
else notes.push('Search Console: skipped, no GSC_SERVICE_ACCOUNT_JSON');
if (!BING) notes.push('Bing: skipped, no BING_WEBMASTER_API_KEY');

for (const seed of seeds) {
  report.seeds.push({
    seed,
    autocomplete: await attempt(`autocomplete "${seed}"`, () => autocomplete(seed)),
    bing: BING ? await attempt(`bing "${seed}"`, () => bing(seed)) : null,
  });
  await sleep(500);
}

if (asJSON) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const L = [];
  L.push(`# Keyword research, ${report.date}`, '');
  if (report.searchConsole?.length) {
    L.push('## Search Console: what merchform.app already shows for (28 days)', '', '| Query | Page | Impr. | Clicks | Pos. |', '|---|---|---|---|---|');
    for (const r of report.searchConsole.slice(0, 40)) L.push(`| ${r.query} | ${r.page.replace('https://merchform.app', '')} | ${r.impressions} | ${r.clicks} | ${r.position} |`);
    L.push('');
  }
  for (const s of report.seeds) {
    L.push(`## ${s.seed}`, '');
    if (s.bing) {
      L.push(`Bing impressions (90 days, US): ${s.bing.impressions}`, '');
      if (s.bing.related.length) L.push('Related on Bing: ' + s.bing.related.map((k) => `${k.query} (${k.impressions})`).join(', '), '');
    }
    if (s.autocomplete?.length) L.push('Autocomplete: ' + s.autocomplete.join(' · '), '');
  }
  if (notes.length) L.push('## Notes', '', ...notes.map((n) => `- ${n}`), '');
  console.log(L.join('\n'));
}
