import audioManifestJson from '@/data/audio-manifest.json';
import {
  getClipart,
  getClipartByThemeOrTag,
  listClipart,
  listCvcClipart,
  type ClipartItem,
} from '@/lib/clipart';

export interface WordAudioEntry {
  id: string;
  word: string;
  theme: string;
  tags: string[];
  cvc: false | { word: string };
  voice: string;
  durationMs: number;
  sizeBytes: number;
  localPath: string;
  url: string;
}

const CDN_AUDIO_BASE = 'https://cdn.kinderesl.com/audio/words';

const manifestEntries = audioManifestJson as WordAudioEntry[];
const audioById = new Map<string, WordAudioEntry>(
  manifestEntries.map((entry) => [entry.id, entry])
);

const allNonVariantClipart = listClipart({ includeVariants: false });
const clipartByWordLower = new Map<string, ClipartItem>();
for (const item of allNonVariantClipart) {
  const key = item.name.toLowerCase().trim();
  if (!clipartByWordLower.has(key)) {
    clipartByWordLower.set(key, item);
  }
}

export interface ListenCardItem {
  id: string;
  word: string;
  theme: string;
  clipart: ClipartItem;
  audioUrl: string;
  durationMs?: number;
}

/**
 * Resolve a single clipart ID or English word to its CDN audio URL.
 */
export function getWordAudioUrl(idOrWord: string): string | null {
  const clean = idOrWord.trim().toLowerCase();
  if (!clean) return null;

  const direct = audioById.get(clean);
  if (direct) return direct.url;

  const clip = getClipart(clean) ?? clipartByWordLower.get(clean);
  if (!clip) return null;

  const baseId = clip.variantOf || clip.id;
  const fromManifest = audioById.get(baseId);
  if (fromManifest) return fromManifest.url;

  return `${CDN_AUDIO_BASE}/${baseId}.m4a`;
}

export function getAudioEntry(id: string): WordAudioEntry | undefined {
  return audioById.get(id);
}

export function toListenCardItem(item: ClipartItem): ListenCardItem {
  const baseId = item.variantOf || item.id;
  const entry = audioById.get(baseId);
  return {
    id: item.id,
    word: item.name,
    theme: item.theme,
    clipart: item,
    audioUrl: entry?.url || `${CDN_AUDIO_BASE}/${baseId}.m4a`,
    durationMs: entry?.durationMs,
  };
}

/**
 * Resolve an ordered list of clipart IDs or English words into ListenCardItems.
 */
export function resolveListenWords(tokens: string[]): ListenCardItem[] {
  const seen = new Set<string>();
  const result: ListenCardItem[] = [];

  for (const raw of tokens) {
    const clean = raw.trim().toLowerCase();
    if (!clean) continue;
    const item = getClipart(clean) ?? clipartByWordLower.get(clean);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(toListenCardItem(item));
  }

  return result;
}

export const LISTEN_WORD_COUNT = allNonVariantClipart.length;

export function listAllListenCards(): ListenCardItem[] {
  return allNonVariantClipart.map(toListenCardItem);
}

export const LISTEN_THEME_PACKS: Array<{
  slug: string;
  title: string;
  subtitle: string;
  clipartIds?: string[];
  themeKey?: string;
}> = [
  {
    slug: 'farm',
    title: 'Farm Animals',
    subtitle: 'Tap any farm animal to hear its English pronunciation.',
    themeKey: 'farm',
  },
  {
    slug: 'cvc',
    title: 'CVC Phonics Words',
    subtitle: 'Short-vowel 3-letter words for beginning readers.',
    clipartIds: ['cat', 'hat', 'mat', 'bed', 'pen', 'pig', 'wig', 'dog', 'log', 'bug', 'sun', 'cup'],
  },
  {
    slug: 'animals',
    title: 'Animals & Bugs',
    subtitle: 'Favorite pets, sea animals, and backyard bugs.',
    themeKey: 'animals',
  },
  {
    slug: 'food',
    title: 'Food & Snacks',
    subtitle: 'Everyday fruits, drinks, and kitchen vocabulary.',
    themeKey: 'food',
  },
  {
    slug: 'winter',
    title: 'Winter & Snow',
    subtitle: 'Cold-weather clothes, snowmen, and winter words.',
    themeKey: 'winter',
  },
  {
    slug: 'classroom',
    title: 'Classroom Objects',
    subtitle: 'School supplies and daily classroom words.',
    themeKey: 'classroom',
  },
  {
    slug: 'weather',
    title: 'Weather & Sky',
    subtitle: 'Sunny, rainy, cloudy, stormy, and windy.',
    themeKey: 'weather',
  },
  {
    slug: 'body',
    title: 'Body Parts',
    subtitle: 'Head, ear, eye, mouth, hand, and foot.',
    themeKey: 'body',
  },
  {
    slug: 'clothes',
    title: 'Clothes',
    subtitle: 'Shirt, dress, coat, boots, socks, and hat.',
    themeKey: 'clothes',
  },
  {
    slug: 'transport',
    title: 'Transportation',
    subtitle: 'Bus, car, train, truck, boat, and airplane.',
    themeKey: 'transport',
  },
  {
    slug: 'household',
    title: 'Home & Household',
    subtitle: 'Bed, mat, mop, hat, bin, and everyday home words.',
    themeKey: 'household',
  },
  {
    slug: 'feelings',
    title: 'Feelings & Emotions',
    subtitle: 'Happy, sad, angry, calm, sleepy, and surprised.',
    themeKey: 'feelings',
  },
  {
    slug: 'helpers',
    title: 'Community Helpers',
    subtitle: 'Teacher, doctor, firefighter, police, chef, and driver.',
    themeKey: 'helpers',
  },
  {
    slug: 'routines',
    title: 'Daily Routines',
    subtitle: 'Circle time, clap, jump, sit, stand, wash, and story.',
    themeKey: 'routines',
  },
  {
    slug: 'nature',
    title: 'Nature & Outdoors',
    subtitle: 'Tree, mountain, rock, grass, cactus, and sunflower.',
    themeKey: 'nature',
  },
  {
    slug: 'shapes',
    title: 'Shapes',
    subtitle: 'Circle, square, triangle, and rectangle.',
    themeKey: 'shapes',
  },
  {
    slug: 'spring',
    title: 'Spring & Garden',
    subtitle: 'Flower, butterfly, rainbow, bunny, chick, and raindrop.',
    themeKey: 'spring',
  },
  {
    slug: 'summer',
    title: 'Summer & Beach',
    subtitle: 'Beach ball, kite, sunglasses, ice cream, and sandcastle.',
    themeKey: 'summer',
  },
  {
    slug: 'fall',
    title: 'Fall & Autumn',
    subtitle: 'Pumpkin, leaf, acorn, owl, squirrel, and scarecrow.',
    themeKey: 'fall',
  },
  {
    slug: 'halloween',
    title: 'Halloween',
    subtitle: 'Ghost, bat, spider, witch hat, cauldron, and candy.',
    themeKey: 'halloween',
  },
  {
    slug: 'christmas',
    title: 'Christmas',
    subtitle: 'Christmas tree, bell, gift, star, stocking, and ornament.',
    themeKey: 'christmas',
  },
  {
    slug: 'valentines',
    title: "Valentine's Day",
    subtitle: 'Heart, love letter, bouquet, cupcake, and teddy bear.',
    themeKey: 'valentines',
  },
];

export function getListenPackBySlug(slug: string): {
  title: string;
  subtitle: string;
  items: ListenCardItem[];
} | null {
  const pack = LISTEN_THEME_PACKS.find((p) => p.slug === slug);
  if (pack) {
    const rawItems = pack.clipartIds
      ? pack.clipartIds.map((id) => getClipart(id)).filter((x): x is ClipartItem => Boolean(x))
      : pack.themeKey === 'cvc'
      ? listCvcClipart()
      : getClipartByThemeOrTag(pack.themeKey || pack.slug);
    return {
      title: pack.title,
      subtitle: pack.subtitle,
      items: rawItems.map(toListenCardItem),
    };
  }

  // Fallback: direct clipart theme name (e.g. halloween, spring, fall, summer, routines...)
  const byTheme = getClipartByThemeOrTag(slug);
  if (byTheme.length > 0) {
    const label = slug.charAt(0).toUpperCase() + slug.slice(1);
    return {
      title: `${label} Vocabulary`,
      subtitle: `Tap any ${label.toLowerCase()} picture to hear the word aloud.`,
      items: byTheme.map(toListenCardItem),
    };
  }

  return null;
}

export function buildListenSharePath(
  wordIds: string[],
  title?: string
): string {
  const params = new URLSearchParams();
  if (wordIds.length > 0) {
    params.set('w', wordIds.slice(0, 24).join(','));
  }
  if (title?.trim()) {
    params.set('title', title.trim().slice(0, 60));
  }
  const qs = params.toString();
  return qs ? `/listen?${qs}` : '/listen';
}
