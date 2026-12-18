import { getAudioEntry, type WordAudioEntry } from '@/lib/audio';
import {
  clipartUrl,
  getClipart,
  listClipart,
  type ClipartItem,
} from '@/lib/clipart';
import {
  vocabularyLookupBases,
  vocabularySpeakText,
  vocabularyTier,
  vocabularyWord,
  type LessonVocabularyCard,
  type LessonVocabularyGroup,
} from '@/lib/lesson-plan-vocabulary';
import type { LessonPlanVocabularyItem } from '@/types/lesson-plan';

export type { LessonVocabularyCard, LessonVocabularyGroup };

const clipartByName = new Map<string, ClipartItem>();
for (const item of listClipart({ includeVariants: true })) {
  const key = item.name.toLowerCase().trim();
  const current = clipartByName.get(key);
  if (!current || (current.variantOf && !item.variantOf)) {
    clipartByName.set(key, item);
  }
}

function cleanToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenVariants(token: string): string[] {
  const clean = cleanToken(token);
  if (!clean) return [];
  const variants = [clean];
  if (clean.includes(' ')) {
    variants.push(clean.replace(/\s+/g, '-'));
    variants.push(clean.replace(/\s+/g, ''));
  } else if (clean.includes('-')) {
    variants.push(clean.replace(/-/g, ' '));
    variants.push(clean.replace(/-/g, ''));
  }
  return variants;
}

function singularForms(word: string): string[] {
  const forms: string[] = [];
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) {
    forms.push(word.slice(0, -1));
  }
  if (word.length > 4 && word.endsWith('es')) {
    forms.push(word.slice(0, -2));
  }
  if (word.length > 4 && word.endsWith('ies')) {
    forms.push(`${word.slice(0, -3)}y`);
  }
  return forms;
}

function pluralForms(word: string): string[] {
  if (word.endsWith('s')) return [];
  if (/[^aeiou]y$/.test(word) && word.length > 2) {
    return [`${word.slice(0, -1)}ies`];
  }
  if (/(s|x|z|ch|sh)$/.test(word)) return [`${word}es`];
  return [`${word}s`];
}

/**
 * Primary word (and its singular/plural forms) is tried before any
 * parenthetical synonym, so `mittens (gloves)` prefers mitten over gloves.
 */
export function vocabularyLibraryTokens(label: string): string[] {
  const tokens: string[] = [];
  const push = (token: string) => {
    if (token && !tokens.includes(token)) tokens.push(token);
  };

  for (const base of vocabularyLookupBases(label)) {
    const variants = tokenVariants(base);
    for (const variant of variants) push(variant);
    for (const variant of variants) {
      for (const singular of singularForms(variant)) push(singular);
      for (const plural of pluralForms(variant)) push(plural);
    }
  }
  return tokens;
}

function findClipart(token: string): ClipartItem | undefined {
  return getClipart(token) ?? clipartByName.get(token);
}

function audioFromClip(clip: ClipartItem): WordAudioEntry | undefined {
  return getAudioEntry(clip.id) ?? (clip.variantOf ? getAudioEntry(clip.variantOf) : undefined);
}

function clipartImageUrl(clip: ClipartItem): string {
  return clipartUrl(clip, { colorMode: clip.hasColor ? 'color' : 'bw' });
}

export function matchVocabularyLibrary(label: string): {
  imageUrl: string | null;
  imageId: string | null;
  audioUrl: string | null;
  audioId: string | null;
} {
  let imageUrl: string | null = null;
  let imageId: string | null = null;
  let audioUrl: string | null = null;
  let audioId: string | null = null;

  for (const token of vocabularyLibraryTokens(label)) {
    const clip = findClipart(token);
    if (!imageUrl && clip) {
      imageUrl = clipartImageUrl(clip);
      imageId = clip.id;
    }
    if (!audioUrl) {
      const entry = getAudioEntry(token) ?? (clip ? audioFromClip(clip) : undefined);
      if (entry?.url) {
        audioUrl = entry.url;
        audioId = entry.id;
      }
    }
    if (imageUrl && audioUrl) break;
  }

  return { imageUrl, imageId, audioUrl, audioId };
}

function cardId(index: number, word: string): string {
  const slug = word.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${index}-${slug || 'word'}`;
}

export function resolveLessonVocabularyCard(
  item: LessonPlanVocabularyItem,
  index: number
): LessonVocabularyCard {
  const word = vocabularyWord(item);
  const library = matchVocabularyLibrary(word);
  const explicitImage = typeof item === 'string' ? undefined : item.imageUrl;
  const explicitAudio = typeof item === 'string' ? undefined : item.audioUrl;

  return {
    id: cardId(index, word),
    word,
    speakText: vocabularySpeakText(word),
    tier: vocabularyTier(item),
    imageUrl: explicitImage || library.imageUrl,
    imageId: explicitImage ? null : library.imageId,
    audioUrl: explicitAudio || library.audioUrl,
    audioId: explicitAudio ? null : library.audioId,
  };
}

export function groupLessonVocabulary(
  items: LessonPlanVocabularyItem[]
): LessonVocabularyGroup[] {
  const cards = items
    .map((item, index) => resolveLessonVocabularyCard(item, index))
    .filter((card) => card.word);

  if (cards.length === 0) return [];

  const hasTiers = cards.some((card) => card.tier);
  if (!hasTiers) {
    return [
      {
        id: 'all',
        title: 'Target Vocabulary',
        description: 'Tap Play on a card to hear that word for the class.',
        cards,
      },
    ];
  }

  const groups: LessonVocabularyGroup[] = [];
  const core = cards.filter((card) => card.tier !== 'extension');
  const extension = cards.filter((card) => card.tier === 'extension');

  if (core.length > 0) {
    groups.push({
      id: 'core',
      title: 'Core Vocabulary (Ages 3–4)',
      description: 'Teach these words first with the youngest learners.',
      cards: core,
    });
  }
  if (extension.length > 0) {
    groups.push({
      id: 'extension',
      title: 'Extension Vocabulary (Ages 5–6)',
      description: 'Add these once the core words feel comfortable.',
      cards: extension,
    });
  }
  return groups;
}
