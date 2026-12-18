import type {
  LessonPlanVocabularyEntry,
  LessonPlanVocabularyItem,
  VocabularyTier,
} from '@/types/lesson-plan';

export interface LessonVocabularyCard {
  id: string;
  word: string;
  speakText: string;
  tier: VocabularyTier | null;
  imageUrl: string | null;
  imageId: string | null;
  audioUrl: string | null;
  audioId: string | null;
}

export interface LessonVocabularyGroup {
  id: 'all' | 'core' | 'extension';
  title: string;
  description: string;
  cards: LessonVocabularyCard[];
}

const TIER_SET = new Set<VocabularyTier>(['core', 'extension']);

function asTier(value: unknown): VocabularyTier | undefined {
  if (typeof value !== 'string') return undefined;
  const tier = value.trim().toLowerCase();
  return TIER_SET.has(tier as VocabularyTier) ? (tier as VocabularyTier) : undefined;
}

function optionalUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const url = value.trim();
  if (!url) return undefined;
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return url;
  } catch {
    return undefined;
  }
  return undefined;
}

function entryFromUnknown(item: unknown): LessonPlanVocabularyItem | null {
  if (typeof item === 'string') {
    const word = item.trim();
    return word ? word : null;
  }
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;

  const obj = item as Record<string, unknown>;
  const word = String(obj.word ?? obj.label ?? '').trim();
  if (!word) return null;

  const tier = asTier(obj.tier);
  const imageUrl = optionalUrl(obj.imageUrl);
  const audioUrl = optionalUrl(obj.audioUrl);

  if (!tier && !imageUrl && !audioUrl) return word;

  const entry: LessonPlanVocabularyEntry = { word };
  if (tier) entry.tier = tier;
  if (imageUrl) entry.imageUrl = imageUrl;
  if (audioUrl) entry.audioUrl = audioUrl;
  return entry;
}

/**
 * Accepts the shapes already stored in Neon (`string[]`) and optional
 * structured entries from the admin API. Never throws.
 */
export function parseVocabularyInput(val: unknown): LessonPlanVocabularyItem[] {
  let raw = val;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        raw = JSON.parse(trimmed);
      } catch {
        raw = trimmed;
      }
    }
    if (typeof raw === 'string') {
      return raw
        .split(/[\n,]+/)
        .map((part) => part.trim())
        .filter(Boolean);
    }
  }

  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const single = entryFromUnknown(raw);
    return single ? [single] : [];
  }
  if (!Array.isArray(raw)) return [];

  const items: LessonPlanVocabularyItem[] = [];
  for (const item of raw) {
    const parsed = entryFromUnknown(item);
    if (parsed) items.push(parsed);
  }
  return items;
}

export function vocabularyWord(item: LessonPlanVocabularyItem): string {
  return typeof item === 'string' ? item.trim() : item.word.trim();
}

export function vocabularyTier(item: LessonPlanVocabularyItem): VocabularyTier | null {
  if (typeof item === 'string') return null;
  return item.tier ?? null;
}

/** Text spoken by the Web Speech fallback: drop parenthetical synonyms. */
export function vocabularySpeakText(label: string): string {
  const primary = label.replace(/\s*\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  return primary || label.trim();
}

/**
 * Lookup order for library matching: the word before parentheses, then each
 * synonym inside parentheses (`mittens (gloves)` → mittens, gloves).
 */
export function vocabularyLookupBases(label: string): string[] {
  const clean = label.replace(/\s+/g, ' ').trim();
  const synonyms: string[] = [];
  const primary = clean
    .replace(/\s*\(([^)]*)\)/g, (_match, inner: string) => {
      inner.split(/\s*(?:\/|,|;|\bor\b)\s*/i).forEach((part) => {
        const synonym = part.trim();
        if (synonym) synonyms.push(synonym);
      });
      return ' ';
    })
    .replace(/\s+/g, ' ')
    .trim();

  const bases = [primary, ...synonyms].filter(Boolean);
  return bases.length > 0 ? bases : [clean].filter(Boolean);
}

export function formatVocabularyForEditor(items: LessonPlanVocabularyItem[]): string {
  if (items.length === 0) return '';
  if (items.every((item) => typeof item === 'string')) {
    return items.join(', ');
  }
  return JSON.stringify(items, null, 2);
}
