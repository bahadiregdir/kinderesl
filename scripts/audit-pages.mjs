#!/usr/bin/env node
/**
 * Audits every URL in <baseUrl>/sitemap.xml for word count, placeholder strings,
 * duplicate titles/descriptions, canonical/robots tags, and sibling similarity.
 *
 * Usage: node scripts/audit-pages.mjs [baseUrl]
 */

const BASE_URL = (process.argv[2] || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const PLACEHOLDER_RE = /\b(coming soon|lorem|TODO|undefined|Loading)\b/i;
const LEGAL_SHORT_PATHS = new Set(['/contact', '/terms', '/cookie-policy', '/privacy-policy']);

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function extractMainText(html) {
  let body = html;
  const mainMatch = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html);
  if (mainMatch) {
    body = mainMatch[1];
  }
  // Include streamed RSC chunks inside <div hidden id="S:...">
  const hiddenChunks = [];
  const hiddenRe = /<div\b[^>]*hidden[^>]*id="S:[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;
  let m;
  while ((m = hiddenRe.exec(html)) !== null) {
    hiddenChunks.push(m[1]);
  }
  const combined = `${body} ${hiddenChunks.join(' ')}`
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return decodeEntities(combined).replace(/\s+/g, ' ').trim();
}

function extractMeta(html, url) {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = titleMatch ? decodeEntities(titleMatch[1]).replace(/\s+/g, ' ').trim() : '';

  const descMatch =
    /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html) ||
    /<meta\s+content="([^"]*)"\s+name="description"/i.exec(html);
  const description = descMatch ? decodeEntities(descMatch[1]).trim() : '';

  const canonMatch =
    /<link\s+rel="canonical"\s+href="([^"]*)"/i.exec(html) ||
    /<link\s+href="([^"]*)"\s+rel="canonical"/i.exec(html);
  const canonical = canonMatch ? canonMatch[1].trim() : '';

  const robotsMatch =
    /<meta\s+name="robots"\s+content="([^"]*)"/i.exec(html) ||
    /<meta\s+content="([^"]*)"\s+name="robots"/i.exec(html);
  const robots = robotsMatch ? robotsMatch[1].trim() : '';

  return { title, description, canonical, robots, url };
}

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function trigramSet(tokens) {
  const set = new Set();
  for (let i = 0; i <= tokens.length - 4; i++) {
    set.add(`${tokens[i]} ${tokens[i + 1]} ${tokens[i + 2]} ${tokens[i + 3]}`);
  }
  return set;
}

function jaccardSimilarity(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const x of setA) {
    if (setB.has(x)) inter++;
  }
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : inter / union;
}

function classifyFamily(pathname) {
  if (pathname.startsWith('/tools/letter-tracing/')) return 'tools/letter-tracing/*';
  if (pathname.startsWith('/tools/number-tracing/')) return 'tools/number-tracing/*';
  if (pathname.startsWith('/tools/sound-boxes-maker/')) return 'tools/sound-boxes-maker/*';
  if (pathname.startsWith('/listen/')) return 'listen/*';
  if (pathname.startsWith('/topics/')) return 'topics/*';
  if (pathname.startsWith('/preschool-themes/')) return 'preschool-themes/*';
  if (pathname.startsWith('/guides/')) return 'guides/*';
  if (pathname.startsWith('/worksheets/')) return 'worksheets/*';
  return null;
}

async function main() {
  console.log(`Fetching sitemap from ${BASE_URL}/sitemap.xml ...`);
  const smRes = await fetch(`${BASE_URL}/sitemap.xml`);
  if (!smRes.ok) {
    throw new Error(`Failed to fetch sitemap.xml: ${smRes.status}`);
  }
  const smXml = await smRes.text();
  const locs = [...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  console.log(`Found ${locs.length} URLs in sitemap.xml`);

  const results = [];
  for (const loc of locs) {
    const parsed = new URL(loc);
    const localUrl = `${BASE_URL}${parsed.pathname}${parsed.search}`;
    const res = await fetch(localUrl);
    const html = await res.text();
    const text = extractMainText(html);
    const tokens = tokenize(text);
    const meta = extractMeta(html, loc);
    const placeholderMatch = PLACEHOLDER_RE.exec(text);

    results.push({
      pathname: parsed.pathname,
      loc,
      status: res.status,
      wordCount: tokens.length,
      tokens,
      placeholder: placeholderMatch ? placeholderMatch[0] : null,
      ...meta,
    });
  }

  const thinPages = results.filter((r) => {
    if (LEGAL_SHORT_PATHS.has(r.pathname)) return r.wordCount < 150;
    if (r.pathname === '/about') return r.wordCount < 500;
    return r.wordCount < 300;
  });

  const placeholderHits = results.filter((r) => r.placeholder);
  const titleMap = new Map();
  for (const r of results) {
    if (!r.title) continue;
    titleMap.set(r.title, [...(titleMap.get(r.title) || []), r.pathname]);
  }
  const duplicateTitles = [...titleMap.entries()].filter(([, paths]) => paths.length > 1);

  const canonicalMismatches = results.filter((r) => {
    if (!r.canonical) return true;
    try {
      return new URL(r.canonical).pathname !== r.pathname;
    } catch {
      return true;
    }
  });

  const noindexInSitemap = results.filter((r) => r.robots.toLowerCase().includes('noindex'));

  // Pairwise similarity per family (max similarity among sibling pairs)
  const families = new Map();
  for (const r of results) {
    const fam = classifyFamily(r.pathname);
    if (!fam) continue;
    families.set(fam, [...(families.get(fam) || []), r]);
  }

  const familyStats = [];
  for (const [fam, items] of families.entries()) {
    if (items.length < 2) continue;
    let maxSim = 0;
    let maxPair = '';
    const sets = items.map((it) => trigramSet(it.tokens));
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const sim = jaccardSimilarity(sets[i], sets[j]);
        if (sim > maxSim) {
          maxSim = sim;
          maxPair = `${items[i].pathname} <-> ${items[j].pathname}`;
        }
      }
    }
    familyStats.push({
      fam,
      count: items.length,
      minWords: Math.min(...items.map((i) => i.wordCount)),
      maxWords: Math.max(...items.map((i) => i.wordCount)),
      maxSimilarityPct: Math.round(maxSim * 100),
      maxPair,
    });
  }

  console.log('\n--- WORD COUNT SUMMARY ---');
  console.log(`Total audited: ${results.length}`);
  console.log(`Thin pages (<300w / <500w about): ${thinPages.length}`);
  for (const p of thinPages) console.log(`  THIN (${p.wordCount}w): ${p.pathname}`);

  console.log(`Placeholder hits: ${placeholderHits.length}`);
  for (const p of placeholderHits) console.log(`  PLACEHOLDER (${p.placeholder}): ${p.pathname}`);

  console.log(`Duplicate titles: ${duplicateTitles.length}`);
  for (const [t, paths] of duplicateTitles) console.log(`  DUP TITLE "${t}": ${paths.join(', ')}`);

  console.log(`Canonical mismatches: ${canonicalMismatches.length}`);
  for (const c of canonicalMismatches) console.log(`  CANONICAL: ${c.pathname} -> ${c.canonical}`);

  console.log(`Noindex in sitemap: ${noindexInSitemap.length}`);
  for (const n of noindexInSitemap) console.log(`  NOINDEX: ${n.pathname}`);

  console.log('\n--- FAMILY SIMILARITY & WORD RANGES ---');
  for (const s of familyStats) {
    console.log(
      `  ${s.fam} (${s.count} pages): ${s.minWords}–${s.maxWords}w | max 4-gram similarity: ${s.maxSimilarityPct}% (${s.maxPair})`
    );
  }

  const hasFailures =
    thinPages.length > 0 ||
    placeholderHits.length > 0 ||
    duplicateTitles.length > 0 ||
    noindexInSitemap.length > 0;
  if (hasFailures) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
