#!/usr/bin/env node
// The site's internal links, as a short index. No dependencies, no AI.
//
//   node scripts/link-map.mjs                      # Markdown report
//   node scripts/link-map.mjs --since 2026-12-01   # mark what is new since then
//   node scripts/link-map.mjs --json               # the same, as JSON
//
// It reads every article (src/content/blog/*.md) and every page
// (src/pages/*.astro) and lists, for each: its title, one-line
// description, headings, the pages it links to in its own text and the
// pages that link to it. Header and footer links are on every page, so
// they are left out: only links in a page's own content count.
//
// The monthly link pass (automation/link-pass.md) reads this index
// instead of the whole site, so its cost stays small as the site grows:
// a few lines per page, and full articles opened only where a link goes.

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const asJSON = args.includes('--json');
const sinceAt = args.indexOf('--since');
const since = sinceAt >= 0 ? args[sinceAt + 1] : null;

// Pages that are not content: no links in or out are expected.
const SKIP_PAGES = new Set(['404', 'sitemap.xml', 'llms.txt']);

const pages = new Map();   // path -> page

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  const data = {};
  if (!m) return { data, body: text };
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*(.*?)\s*(#.*)?$/);
    if (kv) data[kv[1]] = kv[2].replace(/^"(.*)"$/, '$1');
  }
  return { data, body: text.slice(m[0].length) };
}

const internal = (href) => {
  if (!href.startsWith('/') || href.startsWith('//')) return null;
  const path = href.split(/[?#]/)[0].replace(/\.html$/, '').replace(/\/$/, '') || '/';
  if (path.startsWith('/assets') || /\.\w+$/.test(path)) return null;   // files, not pages
  return path;
};

// Articles.
const blogDir = join(root, 'src/content/blog');
for (const file of readdirSync(blogDir).filter((f) => f.endsWith('.md')).sort()) {
  const { data, body } = frontmatter(readFileSync(join(blogDir, file), 'utf8'));
  const links = [...body.matchAll(/\]\((\/[^)\s]*)\)/g), ...body.matchAll(/href="(\/[^"]*)"/g)]
    .map((m) => internal(m[1])).filter(Boolean);
  pages.set(`/blog/${file.replace(/\.md$/, '')}`, {
    path: `/blog/${file.replace(/\.md$/, '')}`,
    kind: 'article',
    title: data.title ?? file,
    description: data.description ?? '',
    date: data.date ?? '',
    draft: data.draft === 'true',
    headings: [...body.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim()),
    out: [...new Set(links)],
  });
}

// Pages: the title and description Base is given, and the links in the page's own markup.
// Links a page gets from shared components (the closing band, the FAQ) are not
// counted; they are the same on every page that uses them.
const pageDir = join(root, 'src/pages');
for (const file of readdirSync(pageDir).filter((f) => f.endsWith('.astro')).sort()) {
  const name = file.replace(/\.astro$/, '');
  if (SKIP_PAGES.has(name)) continue;
  const text = readFileSync(join(pageDir, file), 'utf8');
  // title="..." or title={`... ${FACTS.platform} ...`}: the template's ${...} parts are dropped.
  const title = (text.match(/<Base[^>]*?\btitle="([^"]*)"/)?.[1]
    ?? text.match(/<Base[^>]*?\btitle=\{`([^`]*)`\}/)?.[1]?.replace(/\$\{[^}]*\}/g, '…')
    ?? name);
  const description = text.match(/<Base[^>]*\bdescription="([^"]*)"/)?.[1] ?? '';
  const links = [...text.matchAll(/href="(\/[^"]*)"/g)].map((m) => internal(m[1])).filter(Boolean);
  const path = name === 'index' ? '/' : `/${name}`;
  pages.set(path, {
    path, kind: 'page', title, description, date: '', draft: false,
    headings: [...text.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean),
    out: [...new Set(links)],
  });
}
// The blog list links to every article; count it as one page that links nowhere in particular.
pages.set('/blog', { path: '/blog', kind: 'page', title: 'Blog', description: 'Every article, newest first.', date: '', draft: false, headings: [], out: [] });

// Incoming links, and links to pages that do not exist.
const broken = [];
for (const p of pages.values()) p.in = [];
for (const p of pages.values()) {
  for (const to of p.out) {
    if (to === p.path) continue;
    const target = pages.get(to);
    if (target) target.in.push(p.path);
    else broken.push({ from: p.path, to });
  }
}

const live = [...pages.values()].filter((p) => !p.draft);
const articles = live.filter((p) => p.kind === 'article').sort((a, b) => (a.date < b.date ? 1 : -1));
const isNew = (p) => since && p.kind === 'article' && p.date >= since;
// An article another article never links to is hard for readers and Google to reach.
const fromArticles = (p) => p.in.filter((s) => pages.get(s)?.kind === 'article');
const weak = articles.filter((p) => fromArticles(p).length < 2);

if (asJSON) {
  console.log(JSON.stringify({ since, pages: live, broken, weak: weak.map((p) => p.path) }, null, 2));
  process.exit(0);
}

const out = [];
out.push(`# Link map, ${new Date().toISOString().slice(0, 10)}`, '');
out.push(`${articles.length} published articles, ${live.length - articles.length} pages${since ? `; new since ${since}: ${articles.filter(isNew).length}` : ''}.`, '');
out.push('Only links in a page\'s own text count; header and footer links are left out.', '');

if (broken.length) {
  out.push('## Broken internal links', '');
  for (const b of broken) out.push(`- ${b.from} links to ${b.to}, which does not exist`);
  out.push('');
}
out.push('## Articles fewer than two other articles link to', '');
out.push(weak.length ? weak.map((p) => `- ${p.path} (${fromArticles(p).length})`).join('\n') : 'None.', '');

out.push('## Articles', '');
for (const p of articles) {
  out.push(`### ${p.path}${isNew(p) ? ' (new)' : ''}`);
  out.push(`${p.date}. **${p.title}** ${p.description}`);
  if (p.headings.length) out.push(`Sections: ${p.headings.join(' / ')}`);
  out.push(`Links to: ${p.out.filter((x) => x !== p.path).join(', ') || 'nothing'}`);
  out.push(`Linked from: ${p.in.join(', ') || 'nothing'}`, '');
}
out.push('## Pages', '');
for (const p of live.filter((x) => x.kind === 'page')) {
  out.push(`### ${p.path}`);
  out.push(`**${p.title}** ${p.description}`);
  out.push(`Links to: ${p.out.filter((x) => x !== p.path).join(', ') || 'nothing'}`);
  out.push(`Linked from: ${p.in.join(', ') || 'nothing'}`, '');
}
const drafts = [...pages.values()].filter((p) => p.draft);
if (drafts.length) out.push('## Drafts (not linked to until published)', '', ...drafts.map((p) => `- ${p.path}`), '');
console.log(out.join('\n'));
