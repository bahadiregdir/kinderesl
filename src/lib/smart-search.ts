import searchIndexRaw from '@/data/search-index.json';
import { STOP_WORDS, SYNONYM_GROUPS } from '@/config/search-synonyms';
import type { Worksheet, WorksheetCatalogItem } from '@/types/worksheet';

export type SearchItemKind = 'worksheet' | 'category' | 'tool' | 'game' | 'listen' | 'song';

export interface SearchIndexItem {
  id: string;
  kind: SearchItemKind;
  href: string;
  title: string;
  slug: string;
  category: string;
  tags: string[];
  description: string;
  skillsThemes: string[];
  badge?: string;
  previewImage?: string;
}

export interface SmartSearchResult {
  item: SearchIndexItem;
  score: number;
  matchedTerms: number;
  totalTerms: number;
}

export interface SmartSearchFallback {
  categories: SearchIndexItem[];
  popularWorksheets: SearchIndexItem[];
}

export interface SmartSearchResponse {
  query: string;
  results: SmartSearchResult[];
  worksheets: SmartSearchResult[];
  resources: SmartSearchResult[];
  fallback: SmartSearchFallback | null;
}

const STATIC_INDEX = searchIndexRaw as SearchIndexItem[];

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/colour/g, 'color')
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stemWord(word: string): string {
  let w = word.toLowerCase().replace(/colour/g, 'color');
  if (w.length <= 2) return w;

  if (w.endsWith('ies') && w.length > 4) {
    w = w.slice(0, -3) + 'y';
  } else if (/(ches|shes|xes|sses|zes)$/.test(w) && w.length > 4) {
    w = w.slice(0, -2);
  } else if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) {
    w = w.slice(0, -1);
  }

  if (w.endsWith('ing') && w.length > 5) {
    w = w.slice(0, -3);
    if (/(.)\1$/.test(w) && w.length > 3) {
      w = w.slice(0, -1);
    }
  } else if (w.endsWith('ed') && w.length > 4) {
    w = w.slice(0, -2);
  }

  // Unify silent trailing 'e' on tracing/trace, writing/write, etc.
  if (w.endsWith('e') && w.length > 4) {
    w = w.slice(0, -1);
  }

  return w;
}

function tokenize(text: string): string[] {
  const norm = normalizeText(text);
  if (!norm) return [];
  return norm.split(' ').filter(Boolean);
}

export function tokenizeQuery(rawQuery: string): string[] {
  const tokens = tokenize(rawQuery);
  if (tokens.length === 0) return [];
  const filtered = tokens.filter((t) => !STOP_WORDS.has(t));
  return filtered.length > 0 ? filtered : tokens;
}

function levenshtein(a: string, b: string, maxDist: number): number {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  let prev = new Array<number>(lb + 1);
  let curr = new Array<number>(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;

  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= lb; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[lb];
}

interface PreparedEntry {
  item: SearchIndexItem;
  titleTokens: string[];
  titleStems: string[];
  tagTokens: string[];
  tagStems: string[];
  slugTokens: string[];
  slugStems: string[];
  descTokens: string[];
  descStems: string[];
  fullNormalized: string;
}

function prepareEntry(item: SearchIndexItem): PreparedEntry {
  const titleTokens = tokenize(item.title);
  const tagText = [item.category, ...item.tags, ...item.skillsThemes].join(' ');
  const tagTokens = tokenize(tagText);
  const slugTokens = tokenize(item.slug.replace(/-/g, ' '));
  const descTokens = tokenize(item.description);

  return {
    item,
    titleTokens,
    titleStems: titleTokens.map(stemWord),
    tagTokens,
    tagStems: tagTokens.map(stemWord),
    slugTokens,
    slugStems: slugTokens.map(stemWord),
    descTokens,
    descStems: descTokens.map(stemWord),
    fullNormalized: normalizeText(`${item.title} ${tagText} ${item.slug} ${item.description}`),
  };
}

const PREPARED_STATIC: PreparedEntry[] = STATIC_INDEX.map(prepareEntry);

// Precompute normalized synonym groups
const NORMALIZED_GROUPS: Array<{ phrases: string[]; tokens: Set<string>; stems: Set<string> }> =
  SYNONYM_GROUPS.map((group) => {
    const phrases = group.map(normalizeText).filter(Boolean);
    const tokens = new Set<string>();
    const stems = new Set<string>();
    for (const p of phrases) {
      for (const t of p.split(' ')) {
        if (t && !STOP_WORDS.has(t)) {
          tokens.add(t);
          stems.add(stemWord(t));
        }
      }
    }
    return { phrases, tokens, stems };
  });

interface QueryConcept {
  token: string;
  stem: string;
  synonymPhrases: string[];
  synonymTokens: string[];
  synonymStems: string[];
}

function buildQueryConcepts(rawQuery: string): {
  concepts: QueryConcept[];
  phraseSynonyms: string[];
} {
  const normQuery = normalizeText(rawQuery);
  const queryTokens = tokenizeQuery(rawQuery);
  const phraseSynonyms = new Set<string>();

  for (const g of NORMALIZED_GROUPS) {
    if (g.phrases.some((p) => p.includes(' ') && normQuery.includes(p))) {
      for (const p of g.phrases) {
        phraseSynonyms.add(p);
      }
    }
  }

  const concepts: QueryConcept[] = queryTokens.map((token) => {
    const stem = stemWord(token);
    const synPhrases = new Set<string>();
    const synTokens = new Set<string>();
    const synStems = new Set<string>();

    for (const g of NORMALIZED_GROUPS) {
      const matchesGroup =
        g.tokens.has(token) ||
        g.stems.has(stem) ||
        g.phrases.some((p) => p.includes(' ') && normQuery.includes(p));
      if (matchesGroup) {
        for (const p of g.phrases) synPhrases.add(p);
        for (const t of g.tokens) {
          if (t !== token) synTokens.add(t);
        }
        for (const s of g.stems) {
          if (s !== stem) synStems.add(s);
        }
      }
    }

    return {
      token,
      stem,
      synonymPhrases: Array.from(synPhrases),
      synonymTokens: Array.from(synTokens),
      synonymStems: Array.from(synStems),
    };
  });

  return { concepts, phraseSynonyms: Array.from(phraseSynonyms) };
}

const GENERIC_FORMAT_WORDS = new Set([
  'game',
  'games',
  'activity',
  'activities',
  'word',
  'words',
  'card',
  'cards',
  'maker',
  'tool',
  'tools',
  'board',
  'interactive',
  'pack',
]);

function scoreTokenInField(
  token: string,
  stem: string,
  fieldTokens: string[],
  fieldStems: string[],
  weight: number
): number {
  let best = 0;
  // Levenshtein only for 5+ char tokens, max distance 1
  const maxFuzzy = token.length >= 5 ? 1 : 0;

  for (let i = 0; i < fieldTokens.length; i++) {
    const ft = fieldTokens[i];
    const fs = fieldStems[i];

    if (ft === token || fs === stem) {
      return weight;
    }
    if (token.length >= 3 && (ft.startsWith(token) || fs.startsWith(stem))) {
      best = Math.max(best, weight * 0.65);
      continue;
    }
    if (maxFuzzy > 0 && ft.length >= 5) {
      const dist = Math.min(
        levenshtein(token, ft, maxFuzzy),
        levenshtein(stem, fs, maxFuzzy)
      );
      if (dist <= maxFuzzy) {
        best = Math.max(best, weight * 0.45);
      }
    }
  }

  return best;
}

function scoreEntry(
  entry: PreparedEntry,
  concepts: QueryConcept[],
  phraseSynonyms: string[],
  normQuery: string
): SmartSearchResult | null {
  let totalScore = 0;
  let matchedConcepts = 0;
  let directMatchedConcepts = 0;
  const hasSpecificWord = concepts.some((c) => !GENERIC_FORMAT_WORDS.has(c.token));

  // Exact full-query phrase boost
  if (normQuery.length >= 3 && entry.fullNormalized.includes(normQuery)) {
    totalScore += 18;
  }

  // Phrase-level synonym match (weighted x0.7)
  let hasPhraseSynonym = false;
  for (const phrase of phraseSynonyms) {
    if (phrase.length >= 3 && entry.fullNormalized.includes(phrase)) {
      totalScore += 12 * 0.7;
      hasPhraseSynonym = true;
    }
  }

  for (const c of concepts) {
    const isGeneric = hasSpecificWord && GENERIC_FORMAT_WORDS.has(c.token);
    const conceptMult = isGeneric ? 0.55 : 1.0;

    // 1. Direct token/stem/prefix/fuzzy match
    const titleDirect = scoreTokenInField(c.token, c.stem, entry.titleTokens, entry.titleStems, 10);
    const slugDirect = scoreTokenInField(c.token, c.stem, entry.slugTokens, entry.slugStems, 5);
    const directScore =
      (titleDirect +
        scoreTokenInField(c.token, c.stem, entry.tagTokens, entry.tagStems, 6) +
        slugDirect +
        scoreTokenInField(c.token, c.stem, entry.descTokens, entry.descStems, 2.5)) *
      conceptMult;

    // Theme/specific word appearing in title or slug gets a strong priority boost in multi-word queries
    const themeTitleBoost =
      !isGeneric && concepts.length > 1 && (titleDirect >= 10 || slugDirect >= 5) ? 110 : 0;

    // 2. Synonym token match (weighted at 0.7x so direct matches outrank synonyms)
    let synScore = 0;
    for (let i = 0; i < c.synonymTokens.length; i++) {
      const st = c.synonymTokens[i];
      const ss = stemWord(st);
      const s =
        (scoreTokenInField(st, ss, entry.titleTokens, entry.titleStems, 10) +
          scoreTokenInField(st, ss, entry.tagTokens, entry.tagStems, 6) +
          scoreTokenInField(st, ss, entry.slugTokens, entry.slugStems, 5) +
          scoreTokenInField(st, ss, entry.descTokens, entry.descStems, 2.5)) *
        0.7 *
        conceptMult;
      if (s > synScore) synScore = s;
    }

    const conceptBest = Math.max(directScore + themeTitleBoost, synScore);
    if (conceptBest > 0) {
      matchedConcepts += 1;
      if (directScore > 0) directMatchedConcepts += 1;
      totalScore += conceptBest;
    }
  }

  if (matchedConcepts === 0 && hasPhraseSynonym) {
    matchedConcepts = concepts.length;
  }

  if (matchedConcepts === 0) return null;

  // Boost when ALL query words/concepts match (stronger if directly matched)
  if (matchedConcepts === concepts.length && concepts.length > 1) {
    totalScore += 35 * concepts.length + directMatchedConcepts * 15;
  }

  return {
    item: entry.item,
    score: Math.round(totalScore * 100) / 100,
    matchedTerms: matchedConcepts,
    totalTerms: concepts.length,
  };
}

function buildFallback(): SmartSearchFallback {
  const categories = STATIC_INDEX.filter((item) => item.kind === 'category').slice(0, 6);
  const popularWorksheets = STATIC_INDEX.filter((item) => item.kind === 'worksheet').slice(0, 6);
  return { categories, popularWorksheets };
}

export function smartSearch(
  rawQuery: string,
  extraWorksheets?: Array<Worksheet | WorksheetCatalogItem>,
  extraResources?: SearchIndexItem[]
): SmartSearchResponse {
  const normQuery = normalizeText(rawQuery);
  const { concepts, phraseSynonyms } = buildQueryConcepts(rawQuery);

  if (concepts.length === 0) {
    return {
      query: rawQuery,
      results: [],
      worksheets: [],
      resources: [],
      fallback: null,
    };
  }

  let pool = PREPARED_STATIC;
  if (extraWorksheets && extraWorksheets.length > 0) {
    const existingSlugs = new Set(
      STATIC_INDEX.filter((i) => i.kind === 'worksheet').map((i) => i.slug)
    );
    const additions: PreparedEntry[] = [];
    for (const ws of extraWorksheets) {
      if (existingSlugs.has(ws.slug)) continue;
      const seoTitle = 'seoTitle' in ws && ws.seoTitle ? ws.seoTitle : '';
      const topics = 'topics' in ws && Array.isArray(ws.topics) ? ws.topics : [];
      const keywords = 'keywords' in ws && Array.isArray(ws.keywords) ? ws.keywords : [];
      additions.push(
        prepareEntry({
          id: `ws:${ws.slug}`,
          kind: 'worksheet',
          href: `/worksheets/${ws.slug}`,
          title: [ws.title, seoTitle].filter(Boolean).join(' '),
          slug: ws.slug,
          category: ws.categoryName || ws.subjectName || ws.subject,
          tags: [ws.ages, ...(ws.activityTypes ?? []), ...keywords],
          description: 'searchIndex' in ws ? ws.searchIndex : ws.description,
          skillsThemes: [ws.subject, ws.subjectName, ...(ws.activityTypes ?? []), ...topics],
          badge: `${ws.pages} ${ws.pages === 1 ? 'Page' : 'Pages'} · ${ws.ages}`,
          previewImage: ws.previewImages?.[0],
        })
      );
    }
    if (additions.length > 0) {
      pool = [...PREPARED_STATIC, ...additions];
    }
  }

  if (extraResources && extraResources.length > 0) {
    const existingIds = new Set(pool.map((p) => p.item.id));
    const extraEntries: PreparedEntry[] = [];
    for (const res of extraResources) {
      if (existingIds.has(res.id)) continue;
      extraEntries.push(prepareEntry(res));
    }
    if (extraEntries.length > 0) {
      pool = [...pool, ...extraEntries];
    }
  }

  const scored: SmartSearchResult[] = [];
  for (const entry of pool) {
    const res = scoreEntry(entry, concepts, phraseSynonyms, normQuery);
    if (res) scored.push(res);
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      b.matchedTerms - a.matchedTerms ||
      a.item.title.localeCompare(b.item.title)
  );

  // Minimum score threshold: drop results below 35% of the top score
  const topScore = scored[0]?.score ?? 0;
  const minScore = topScore * 0.35;
  const filtered = scored.filter((r) => r.score >= minScore);

  const worksheets = filtered.filter((r) => r.item.kind === 'worksheet');
  const resources = filtered.filter((r) => r.item.kind !== 'worksheet');

  return {
    query: rawQuery,
    results: filtered,
    worksheets,
    resources,
    fallback: filtered.length === 0 ? buildFallback() : null,
  };
}
