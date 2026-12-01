import { PDFDocument, StandardFonts, degrees, rgb, type PDFImage, type PDFPage } from 'pdf-lib';
import {
  fetchClipartBytesCached,
  formatClipartLabel,
  getClipart,
  getClipartByThemeOrTag,
  listCvcClipart,
  type ClipartColorMode,
  type ClipartItem,
} from '@/lib/clipart';
import {
  PDF_PALETTE,
  drawHandwritingGuideLinesPdf,
  drawStartDotPdf,
  drawStrokeCommandsPdf,
  getPaperLabel,
  getSheetSize,
  toWinAnsiSafe,
  type PaperSizeOption,
} from '@/lib/pdf-stroke-utils';
import { layoutNameStrokes } from '@/lib/tracing-strokes';
import { stampAudioQrOnFirstPage } from '@/lib/qr-pdf';

export type MiniBookFormat = 'half-page' | 'one-sheet-zine';
export type MiniBookCaptionMode =
  | 'i-see'
  | 'this-is'
  | 'word-only'
  | 'trace-word'
  | 'decodable';

export interface MiniBookPreset {
  id: string;
  label: string;
  title: string;
  clipartIds: string[];
  category?: 'theme' | 'decodable';
  focusSkill?: string;
  heartWords?: string[];
  defaultCaptionMode?: MiniBookCaptionMode;
  decodableSentences?: Record<string, string>;
}

export interface MiniBookConfig {
  title: string;
  clipartIds: string[];
  format: MiniBookFormat;
  captionMode: MiniBookCaptionMode;
  paperSize: PaperSizeOption;
  showFoldGuides: boolean;
  includeAudioQr?: boolean;
  focusSkill?: string;
  heartWords?: string[];
  customSentences?: Record<string, string>;
}

export const DECODABLE_CVC_SENTENCES: Record<string, string> = {
  cat: 'A cat is on the mat.',
  hat: 'The cat has a hat.',
  rat: 'A rat is in the hat!',
  mat: 'The rat sat on the mat.',
  bat: 'A bat can tap the hat.',
  'flying-bat': 'A bat can flit up high.',
  bag: 'Put the hat in the bag.',
  van: 'A red van can go fast.',
  sad: 'The pup is not sad.',
  bed: 'Ted sat on the bed.',
  pen: 'A red pen is on the bed.',
  web: 'A bug is in the web.',
  net: 'Get the net! Get the bug!',
  egg: 'An egg is in the nest.',
  nest: 'The hen sits on the nest.',
  pig: 'A big pig can sit.',
  wig: 'The pig has a wig.',
  bib: 'The pig has a red bib.',
  bin: 'A tin bin is big.',
  lid: 'Put the lid on the bin.',
  sit: 'Sit, pig! Sit on the mat.',
  dog: 'A dog is on a log.',
  log: 'Hop on the big log!',
  pot: 'The pot is hot.',
  mop: 'Mom has a wet mop.',
  top: 'Tap the top on the box.',
  box: 'The dog sat in a box.',
  bug: 'A bug is in the sun.',
  sun: 'The hot sun is up!',
  jug: 'The bug is on a jug.',
  cup: 'A bug sat in my cup.',
  bun: 'A bun is in the cup.',
  bus: 'Hop on the big bus!',
  bell: 'Ring the big red bell!',
  fish: 'A red fish can swim.',
  duck: 'The duck sat on the mud.',
  sheep: 'The sheep is on the hill.',
  chick: 'A yellow chick can peep.',
  sled: 'The red sled is on the hill.',
  boat: 'A red boat is on the pond.',
  rain: 'Rain fell on the green leaf.',
};

export const DECODABLE_MINI_BOOK_PRESETS: MiniBookPreset[] = [
  {
    id: 'decodable-short-a',
    label: 'Short A (-at) · Cat on Mat',
    title: 'The Cat on the Mat',
    category: 'decodable',
    focusSkill: 'Short a (-at, -ag)',
    heartWords: ['a', 'the', 'is', 'on', 'has', 'put'],
    defaultCaptionMode: 'decodable',
    clipartIds: ['cat', 'hat', 'rat', 'mat', 'bat', 'bag'],
    decodableSentences: {
      cat: 'A cat is on the mat.',
      hat: 'The cat has a hat.',
      rat: 'A rat is in the hat!',
      mat: 'The rat sat on the mat.',
      bat: 'A bat can tap the hat.',
      bag: 'Put the hat in the bag.',
    },
  },
  {
    id: 'decodable-short-e',
    label: 'Short E (-ed/-en/-et) · Red Pen',
    title: 'The Red Pen and Net',
    category: 'decodable',
    focusSkill: 'Short e (-ed, -en, -eb, -et)',
    heartWords: ['a', 'the', 'is', 'on', 'in'],
    defaultCaptionMode: 'decodable',
    clipartIds: ['bed', 'pen', 'web', 'net', 'egg', 'nest'],
    decodableSentences: {
      bed: 'Ted sat on the bed.',
      pen: 'A red pen is on the bed.',
      web: 'A bug is in the web.',
      net: 'Get the net! Get the bug!',
      egg: 'An egg is in the nest.',
      nest: 'The hen sits on the nest.',
    },
  },
  {
    id: 'decodable-short-i',
    label: 'Short I (-ig/-ib/-in) · Big Pig',
    title: 'The Big Pig',
    category: 'decodable',
    focusSkill: 'Short i (-ig, -ib, -in, -id, -it)',
    heartWords: ['a', 'the', 'is', 'has', 'put'],
    defaultCaptionMode: 'decodable',
    clipartIds: ['pig', 'wig', 'bib', 'bin', 'lid', 'sit'],
    decodableSentences: {
      pig: 'A big pig can sit.',
      wig: 'The pig has a wig.',
      bib: 'The pig has a red bib.',
      bin: 'A tin bin is big.',
      lid: 'Put the lid on the bin.',
      sit: 'Sit, pig! Sit on the mat.',
    },
  },
  {
    id: 'decodable-short-o',
    label: 'Short O (-og/-ot/-op) · Dog on Log',
    title: 'The Dog on the Log',
    category: 'decodable',
    focusSkill: 'Short o (-og, -ot, -op, -ox)',
    heartWords: ['a', 'the', 'is', 'on', 'in'],
    defaultCaptionMode: 'decodable',
    clipartIds: ['dog', 'log', 'pot', 'mop', 'top', 'box'],
    decodableSentences: {
      dog: 'A dog is on a log.',
      log: 'Hop on the big log!',
      pot: 'The pot is hot.',
      mop: 'Mom has a wet mop.',
      top: 'Tap the top on the box.',
      box: 'The dog sat in a box.',
    },
  },
  {
    id: 'decodable-short-u',
    label: 'Short U (-ug/-un/-up) · Bug in Sun',
    title: 'A Bug in the Sun',
    category: 'decodable',
    focusSkill: 'Short u (-ug, -un, -up, -us)',
    heartWords: ['a', 'the', 'is', 'in', 'on', 'my'],
    defaultCaptionMode: 'decodable',
    clipartIds: ['bug', 'sun', 'jug', 'cup', 'bun', 'bus'],
    decodableSentences: {
      bug: 'A bug is in the sun.',
      sun: 'The hot sun is up!',
      jug: 'The bug is on a jug.',
      cup: 'A bug sat in my cup.',
      bun: 'A bun is in the cup.',
      bus: 'Hop on the big bus!',
    },
  },
  {
    id: 'decodable-cvc-mix',
    label: 'Mixed CVC · Hop on the Bus',
    title: 'Hop on the Bus',
    category: 'decodable',
    focusSkill: 'Mixed Short Vowels (a, e, i, o, u)',
    heartWords: ['a', 'the', 'is', 'to', 'has', 'go'],
    defaultCaptionMode: 'decodable',
    clipartIds: ['cat', 'dog', 'pig', 'bug', 'sun', 'bus'],
    decodableSentences: {
      cat: 'The cat ran to the bus.',
      dog: 'The dog sat on the mat.',
      pig: 'A pig has a red cup.',
      bug: 'A bug is on the log.',
      sun: 'The sun is hot and big.',
      bus: 'Get on the bus! Let us go!',
    },
  },
];

function idsFromTheme(key: string, limit = 6): string[] {
  return getClipartByThemeOrTag(key)
    .slice(0, limit)
    .map((i) => i.id);
}

export const MINI_BOOK_PRESETS: MiniBookPreset[] = [
  {
    id: 'farm',
    label: 'Farm Animals (6)',
    title: 'Farm Animals Book',
    clipartIds: idsFromTheme('farm', 6),
  },
  {
    id: 'winter',
    label: 'Winter (6)',
    title: 'Winter Book',
    clipartIds: getClipartByThemeOrTag('winter')
      .filter((i) => i.theme === 'winter')
      .slice(0, 6)
      .map((i) => i.id),
  },
  {
    id: 'halloween',
    label: 'Halloween (6)',
    title: 'Halloween Book',
    clipartIds: idsFromTheme('halloween', 6),
  },
  {
    id: 'fall',
    label: 'Fall (6)',
    title: 'Fall Leaves & Harvest Book',
    clipartIds: idsFromTheme('fall', 6),
  },
  {
    id: 'christmas',
    label: 'Christmas (6)',
    title: 'Christmas Book',
    clipartIds: idsFromTheme('christmas', 6),
  },
  {
    id: 'spring',
    label: 'Spring (6)',
    title: 'Spring Garden Book',
    clipartIds: idsFromTheme('spring', 6),
  },
  {
    id: 'valentines',
    label: "Valentine's (6)",
    title: "Valentine's Book",
    clipartIds: idsFromTheme('valentines', 6),
  },
  {
    id: 'summer',
    label: 'Summer (6)',
    title: 'Summer Beach Book',
    clipartIds: idsFromTheme('summer', 6),
  },
  {
    id: 'animals',
    label: 'Animals (6)',
    title: 'Animals Book',
    clipartIds: idsFromTheme('animals', 6),
  },
  {
    id: 'food',
    label: 'Food (6)',
    title: 'Healthy Food Book',
    clipartIds: idsFromTheme('food', 6),
  },
  {
    id: 'classroom',
    label: 'Classroom (6)',
    title: 'My Classroom Book',
    clipartIds: idsFromTheme('classroom', 6),
  },
  {
    id: 'weather',
    label: 'Weather (6)',
    title: 'Weather Book',
    clipartIds: idsFromTheme('weather', 6),
  },
  {
    id: 'transport',
    label: 'Transport (6)',
    title: 'Things That Go Book',
    clipartIds: idsFromTheme('transport', 6),
  },
  {
    id: 'clothes',
    label: 'Clothes (6)',
    title: 'Clothes Book',
    clipartIds: idsFromTheme('clothes', 6),
  },
  {
    id: 'nature',
    label: 'Nature (6)',
    title: 'Outdoor Nature Book',
    clipartIds: idsFromTheme('nature', 6),
  },
  {
    id: 'body',
    label: 'Body Parts (6)',
    title: 'My Body Book',
    clipartIds: idsFromTheme('body', 6),
  },
  {
    id: 'feelings',
    label: 'Feelings (6)',
    title: 'My Feelings Book',
    clipartIds: idsFromTheme('feelings', 6),
  },
  {
    id: 'helpers',
    label: 'Helpers (6)',
    title: 'Community Helpers Book',
    clipartIds: idsFromTheme('helpers', 6),
  },
  {
    id: 'routines',
    label: 'Routines (6)',
    title: 'Daily Routines Book',
    clipartIds: idsFromTheme('routines', 6),
  },
  {
    id: 'cvc',
    label: 'CVC Words (6)',
    title: 'CVC Reading Book',
    clipartIds: listCvcClipart()
      .slice(0, 6)
      .map((i) => i.id),
  },
];

export const ALL_MINI_BOOK_PRESETS: MiniBookPreset[] = [
  ...DECODABLE_MINI_BOOK_PRESETS,
  ...MINI_BOOK_PRESETS,
];

const VOWEL_ARTICLE_EXCEPTIONS = new Set(['umbrella', 'unicorn', 'x-ray']);

const CUSTOM_PHRASE_MAP: Record<string, string> = {
  cocoa: 'a cup of cocoa',
  police: 'a police officer',
  sun: 'the sun',
  wind: 'the wind',
  'x-ray': 'an x-ray',
  'christmas tree': 'a Christmas tree',
  'easter egg': 'an Easter egg',
};

const UNCOUNTABLE_NOUNS = new Set([
  'snow',
  'rain',
  'glue',
  'yarn',
  'candy',
  'candy corn',
  'ice cream',
  'grass',
]);

const PLURAL_NOUNS = new Set([
  'grapes',
  'boots',
  'sunglasses',
  'scissors',
  'chocolates',
  'socks',
]);

const FEELING_WORDS = new Set([
  'angry',
  'calm',
  'happy',
  'sad',
  'sleepy',
  'surprised',
]);

const ROUTINE_SENTENCES: Record<string, { 'i-see': string; 'this-is': string }> = {
  arrive: { 'i-see': 'I arrive at school.', 'this-is': 'Time to arrive.' },
  'circle time': { 'i-see': 'It is circle time.', 'this-is': 'This is circle time.' },
  clap: { 'i-see': 'I can clap.', 'this-is': "Let's clap!" },
  jump: { 'i-see': 'I can jump.', 'this-is': "Let's jump!" },
  listen: { 'i-see': 'I can listen.', 'this-is': "Let's listen!" },
  outdoor: { 'i-see': 'I play outdoors.', 'this-is': 'Time to play outdoors.' },
  'raise hand': { 'i-see': 'I raise my hand.', 'this-is': 'Raise your hand.' },
  sit: { 'i-see': 'I can sit.', 'this-is': "Let's sit down." },
  stand: { 'i-see': 'I can stand.', 'this-is': "Let's stand up." },
  story: { 'i-see': 'It is story time.', 'this-is': 'This is a story.' },
  'table work': { 'i-see': 'It is table work.', 'this-is': 'This is table work.' },
  wash: { 'i-see': 'I wash my hands.', 'this-is': 'Time to wash hands.' },
};

export function formatMiniBookSentence(
  wordRaw: string,
  mode: MiniBookCaptionMode,
  options?: {
    clipartId?: string;
    customSentences?: Record<string, string>;
  }
): string {
  const clean = toWinAnsiSafe(wordRaw);
  const lower = clean.toLowerCase();
  if (mode === 'word-only' || mode === 'trace-word') {
    return clean;
  }

  if (mode === 'decodable') {
    const id = options?.clipartId?.toLowerCase();
    const fromCustom =
      (id && options?.customSentences?.[id]) || options?.customSentences?.[lower];
    if (fromCustom) return toWinAnsiSafe(fromCustom);

    const fromBuiltIn =
      (id && DECODABLE_CVC_SENTENCES[id]) || DECODABLE_CVC_SENTENCES[lower];
    if (fromBuiltIn) return toWinAnsiSafe(fromBuiltIn);
  }

  const routine = ROUTINE_SENTENCES[lower];
  if (routine) {
    return mode === 'this-is' ? routine['this-is'] : routine['i-see'];
  }

  if (FEELING_WORDS.has(lower)) {
    if (mode === 'this-is') {
      return `I feel ${lower}.`;
    }
    return `I see ${lower === 'angry' ? 'an' : 'a'} ${lower} face.`;
  }

  if (PLURAL_NOUNS.has(lower)) {
    return mode === 'this-is' ? `These are ${lower}.` : `I see ${lower}.`;
  }

  if (UNCOUNTABLE_NOUNS.has(lower)) {
    return mode === 'this-is' ? `This is ${lower}.` : `I see ${lower}.`;
  }

  const customPhrase = CUSTOM_PHRASE_MAP[lower];
  if (customPhrase) {
    return mode === 'this-is' ? `This is ${customPhrase}.` : `I see ${customPhrase}.`;
  }

  const startsWithVowel = /^[aeiou]/i.test(lower) && lower !== 'unicorn';
  const article = VOWEL_ARTICLE_EXCEPTIONS.has(lower)
    ? lower === 'unicorn'
      ? 'a'
      : 'an'
    : startsWithVowel
    ? 'an'
    : 'a';

  if (mode === 'this-is') {
    return `This is ${article} ${lower}.`;
  }
  return `I see ${article} ${lower}.`;
}

function fitFontSize(
  text: string,
  font: { widthOfTextAtSize: (t: string, s: number) => number },
  maxWidth: number,
  maxSize: number,
  minSize = 8
): { text: string; size: number } {
  const clean = toWinAnsiSafe(text);
  let size = maxSize;
  while (size > minSize && font.widthOfTextAtSize(clean, size) > maxWidth) {
    size -= 0.5;
  }
  return { text: clean, size };
}

export function normalizeBookTitle(raw: string, isDecodable = false): string {
  const clean = toWinAnsiSafe(raw) || 'Mini Book';
  if (isDecodable || /^(my|the|a|an|hop)\s+/i.test(clean)) {
    return clean;
  }
  return `My ${clean}`;
}

export async function generateMiniBookPdf(
  config: MiniBookConfig,
  options: {
    colorMode?: ClipartColorMode;
    loadClipartBytes?: (item: ClipartItem) => Promise<Uint8Array>;
  } = {}
): Promise<Uint8Array> {
  const loadClipart =
    options.loadClipartBytes ??
    ((item) => fetchClipartBytesCached(item, '', options.colorMode ?? 'bw'));

  const uniqueIds = Array.from(new Set(config.clipartIds)).filter((id) =>
    Boolean(getClipart(id))
  );
  const effectiveIds = (
    uniqueIds.length >= 4
      ? uniqueIds
      : Array.from(new Set([...uniqueIds, ...MINI_BOOK_PRESETS[0].clipartIds]))
  ).slice(0, config.format === 'one-sheet-zine' ? 6 : 7);

  // Pad zine to 6 story panels cleanly if somehow < 6
  while (config.format === 'one-sheet-zine' && effectiveIds.length < 6) {
    effectiveIds.push(effectiveIds[effectiveIds.length % effectiveIds.length]);
  }

  const doc = await PDFDocument.create();
  doc.setTitle(`${toWinAnsiSafe(config.title || 'Printable Mini-Book')} - KinderESL`);
  doc.setAuthor('KinderESL Educational Resources');
  doc.setCreator('KinderESL Foldable Mini-Book Maker');

  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  const imageMap = new Map<string, PDFImage>();
  await Promise.all(
    Array.from(new Set(effectiveIds)).map(async (id) => {
      const item = getClipart(id);
      if (!item) return;
      const bytes = await loadClipart(item);
      const img = await doc.embedPng(bytes);
      imageMap.set(id, img);
    })
  );

  const { width: pageW, height: pageH } = getSheetSize(config.paperSize, 'landscape');
  const toY = (yTop: number) => pageH - yTop;
  const isDecodable = config.captionMode === 'decodable' || Boolean(config.focusSkill);
  const bookTitle = normalizeBookTitle(config.title, isDecodable);
  const paperLabel = getPaperLabel(config.paperSize);
  const focusWords = Array.from(
    new Set(
      effectiveIds
        .map((id) => getClipart(id))
        .filter((it): it is ClipartItem => Boolean(it))
        .map((it) => toWinAnsiSafe(it.name.toLowerCase()))
    )
  );

  if (config.format === 'half-page') {
    type PanelSpec =
      | { kind: 'cover'; clipartId: string }
      | { kind: 'story'; pageNum: number; clipartId: string }
      | { kind: 'back' };

    const panels: PanelSpec[] = [
      { kind: 'cover', clipartId: effectiveIds[0] },
      ...effectiveIds.map((id, idx) => ({
        kind: 'story' as const,
        pageNum: idx + 1,
        clipartId: id,
      })),
      { kind: 'back' },
    ];
    if (panels.length % 2 === 1) {
      // Ensure cover + back remain cleanly paired by repeating cover panel only never—instead keep odd 5/7 story pages → even total!
      // Wait: 1 cover + 7 story + 1 back = 9 → slice story to 6 or pad. Let's make back extra blank writing page if odd.
      panels.splice(panels.length - 1, 0, {
        kind: 'story',
        pageNum: effectiveIds.length + 1,
        clipartId: effectiveIds[0],
      });
    }

    const halfW = pageW / 2;
    const drawHalfPanel = (page: PDFPage, slotX: number, panel: PanelSpec) => {
      const pad = 26;
      const fx = slotX + pad;
      const fy = 26;
      const fw = halfW - pad * 2;
      const fh = pageH - 52;

      page.drawRectangle({
        x: fx,
        y: toY(fy + fh),
        width: fw,
        height: fh,
        color: PDF_PALETTE.white,
        borderColor: PDF_PALETTE.teal,
        borderWidth: 1.6,
      });

      // Staple marks along left inside edge
      if (config.showFoldGuides) {
        for (const frac of [0.22, 0.5, 0.78]) {
          const sy = fy + fh * frac;
          page.drawLine({
            start: { x: fx + 6, y: toY(sy - 8) },
            end: { x: fx + 6, y: toY(sy + 8) },
            thickness: 1.3,
            color: PDF_PALETTE.lineSolid,
          });
        }
      }

      if (panel.kind === 'cover') {
        page.drawRectangle({
          x: fx + 1.5,
          y: toY(fy + 58),
          width: fw - 3,
          height: 56,
          color: PDF_PALETTE.tealSoft,
        });
        const { text: tText, size: tSize } = fitFontSize(bookTitle, fontBold, fw - 32, 22, 13);
        const tw = fontBold.widthOfTextAtSize(tText, tSize);
        page.drawText(tText, {
          x: fx + (fw - tw) / 2,
          y: toY(fy + 38),
          size: tSize,
          font: fontBold,
          color: PDF_PALETTE.inkDark,
        });

        let coverTopY = fy + 78;
        if (isDecodable) {
          const badgeText = `Phonics Focus: ${toWinAnsiSafe(config.focusSkill || 'CVC Decodable Reader')}`;
          const { text: bText, size: bSize } = fitFontSize(badgeText, fontBold, fw - 44, 10, 8);
          const bw = fontBold.widthOfTextAtSize(bText, bSize);
          page.drawRectangle({
            x: fx + 20,
            y: toY(fy + 84),
            width: fw - 40,
            height: 20,
            color: rgb(1, 0.96, 0.87),
            borderColor: rgb(0.95, 0.71, 0.27),
            borderWidth: 0.9,
          });
          page.drawText(bText, {
            x: fx + (fw - bw) / 2,
            y: toY(fy + 77),
            size: bSize,
            font: fontBold,
            color: PDF_PALETTE.inkDark,
          });
          coverTopY = fy + 94;
        }

        const img = imageMap.get(panel.clipartId);
        if (img) {
          const avail = Math.min(fw - 70, fh - (coverTopY - fy) - 112);
          const sc = Math.min(avail / img.width, avail / img.height);
          const dw = img.width * sc;
          const dh = img.height * sc;
          page.drawImage(img, {
            x: fx + (fw - dw) / 2,
            y: toY(coverTopY + (avail - dh) / 2 + dh),
            width: dw,
            height: dh,
          });
        }

        const nameLine = 'Name: ___________________________';
        const nw = fontBold.widthOfTextAtSize(nameLine, 12);
        page.drawText(nameLine, {
          x: fx + (fw - nw) / 2,
          y: toY(fy + fh - 44),
          size: 12,
          font: fontBold,
          color: PDF_PALETTE.inkDark,
        });

        const foot = `${paperLabel}  |  Color & Read Mini-Book  |  KinderESL.com`;
        const fwTxt = fontRegular.widthOfTextAtSize(foot, 8);
        page.drawText(foot, {
          x: fx + (fw - fwTxt) / 2,
          y: toY(fy + fh - 16),
          size: 8,
          font: fontRegular,
          color: PDF_PALETTE.inkMuted,
        });
        return;
      }

      if (panel.kind === 'back') {
        if (isDecodable) {
          const endStr = 'The End!';
          const ew = fontBold.widthOfTextAtSize(endStr, 24);
          page.drawText(endStr, {
            x: fx + (fw - ew) / 2,
            y: toY(fy + 76),
            size: 24,
            font: fontBold,
            color: PDF_PALETTE.teal,
          });

          const sub = 'Great decoding! Read your book 3 times:';
          const sw = fontRegular.widthOfTextAtSize(sub, 11);
          page.drawText(sub, {
            x: fx + (fw - sw) / 2,
            y: toY(fy + 116),
            size: 11,
            font: fontRegular,
            color: PDF_PALETTE.inkDark,
          });

          const centerXs = [fx + fw / 2 - 64, fx + fw / 2, fx + fw / 2 + 64];
          centerXs.forEach((cx, idx) => {
            page.drawCircle({
              x: cx,
              y: toY(fy + 170),
              size: 20,
              color: PDF_PALETTE.white,
              borderColor: PDF_PALETTE.teal,
              borderWidth: 1.5,
            });
            const lbl = `${idx + 1}x`;
            const lw = fontBold.widthOfTextAtSize(lbl, 12);
            page.drawText(lbl, {
              x: cx - lw / 2,
              y: toY(fy + 174),
              size: 12,
              font: fontBold,
              color: PDF_PALETTE.teal,
            });
          });

          const boxTop = fy + 224;
          const boxH = config.heartWords?.length ? 114 : 74;
          page.drawRectangle({
            x: fx + 20,
            y: toY(boxTop + boxH),
            width: fw - 40,
            height: boxH,
            color: PDF_PALETTE.tealSoft,
            borderColor: PDF_PALETTE.tealBorder,
            borderWidth: 1,
          });
          const wHdr = 'Words to Blend:';
          const whw = fontBold.widthOfTextAtSize(wHdr, 10.5);
          page.drawText(wHdr, {
            x: fx + (fw - whw) / 2,
            y: toY(boxTop + 22),
            size: 10.5,
            font: fontBold,
            color: PDF_PALETTE.teal,
          });
          const { text: wordsStr, size: wSize } = fitFontSize(
            focusWords.join('  ·  '),
            fontBold,
            fw - 56,
            13,
            9
          );
          const wsw = fontBold.widthOfTextAtSize(wordsStr, wSize);
          page.drawText(wordsStr, {
            x: fx + (fw - wsw) / 2,
            y: toY(boxTop + 48),
            size: wSize,
            font: fontBold,
            color: PDF_PALETTE.inkDark,
          });

          if (config.heartWords?.length) {
            const hHdr = 'Heart Words:';
            const hhw = fontBold.widthOfTextAtSize(hHdr, 10);
            page.drawText(hHdr, {
              x: fx + (fw - hhw) / 2,
              y: toY(boxTop + 76),
              size: 10,
              font: fontBold,
              color: PDF_PALETTE.inkMuted,
            });
            const { text: hwStr, size: hSize } = fitFontSize(
              config.heartWords.join(', '),
              fontRegular,
              fw - 56,
              11.5,
              8.5
            );
            const hwWidth = fontRegular.widthOfTextAtSize(hwStr, hSize);
            page.drawText(hwStr, {
              x: fx + (fw - hwWidth) / 2,
              y: toY(boxTop + 96),
              size: hSize,
              font: fontRegular,
              color: PDF_PALETTE.inkDark,
            });
          }
        } else {
          const endStr = 'The End!';
          const ew = fontBold.widthOfTextAtSize(endStr, 26);
          page.drawText(endStr, {
            x: fx + (fw - ew) / 2,
            y: toY(fy + 115),
            size: 26,
            font: fontBold,
            color: PDF_PALETTE.teal,
          });

          const sub = 'Great reading! Read your mini-book 3 times:';
          const sw = fontRegular.widthOfTextAtSize(sub, 12);
          page.drawText(sub, {
            x: fx + (fw - sw) / 2,
            y: toY(fy + 170),
            size: 12,
            font: fontRegular,
            color: PDF_PALETTE.inkDark,
          });

          // 3 check circles to color after each read
          const centerXs = [fx + fw / 2 - 70, fx + fw / 2, fx + fw / 2 + 70];
          centerXs.forEach((cx, idx) => {
            page.drawCircle({
              x: cx,
              y: toY(fy + 250),
              size: 24,
              color: PDF_PALETTE.white,
              borderColor: PDF_PALETTE.teal,
              borderWidth: 1.6,
            });
            const lbl = `${idx + 1}x`;
            const lw = fontBold.widthOfTextAtSize(lbl, 13);
            page.drawText(lbl, {
              x: cx - lw / 2,
              y: toY(fy + 254),
              size: 13,
              font: fontBold,
              color: PDF_PALETTE.teal,
            });
          });
        }

        const foot = 'Free preschool & ESL printables at KinderESL.com';
        const ftW = fontRegular.widthOfTextAtSize(foot, 8.5);
        page.drawText(foot, {
          x: fx + (fw - ftW) / 2,
          y: toY(fy + fh - 22),
          size: 8.5,
          font: fontRegular,
          color: PDF_PALETTE.inkMuted,
        });
        return;
      }

      // Story page
      const item = getClipart(panel.clipartId);
      const wordLabel = item ? formatClipartLabel(item) : '';
      const img = imageMap.get(panel.clipartId);
      const bottomBandH = config.captionMode === 'trace-word' ? 112 : 84;
      const imgBoxH = fh - bottomBandH - 42;
      const imgBoxW = fw - 56;

      if (img) {
        const sc = Math.min(imgBoxW / img.width, imgBoxH / img.height);
        const dw = img.width * sc;
        const dh = img.height * sc;
        page.drawImage(img, {
          x: fx + (fw - dw) / 2,
          y: toY(fy + 22 + (imgBoxH - dh) / 2 + dh),
          width: dw,
          height: dh,
        });
      }

      if (config.captionMode === 'trace-word') {
        const traceBoxX = fx + 28;
        const traceBoxW = fw - 56;
        const traceBoxH = 54;
        const traceBoxY = fy + fh - bottomBandH + 14;

        drawHandwritingGuideLinesPdf(page, pageH, {
          x: traceBoxX,
          y: traceBoxY,
          width: traceBoxW,
          height: traceBoxH,
        });

        const layout = layoutNameStrokes(wordLabel, {
          boxX: traceBoxX + 6,
          boxY: traceBoxY,
          boxWidth: traceBoxW - 12,
          rowHeight: traceBoxH,
          align: 'center',
        });
        const sw = Math.max(1.5, Math.min(2.3, layout.scale * 0.04));
        const dotR = Math.max(1.9, Math.min(2.9, layout.scale * 0.05));
        for (const s of layout.strokes) {
          drawStrokeCommandsPdf(page, pageH, s.commands, {
            lineWidth: sw,
            color: PDF_PALETTE.traceDark,
            dashed: true,
          });
          if (s.startDot) {
            drawStartDotPdf(page, pageH, s.startDot[0], s.startDot[1], dotR);
          }
        }
      } else {
        const caption = formatMiniBookSentence(wordLabel, config.captionMode, {
          clipartId: panel.clipartId,
          customSentences: config.customSentences,
        });
        const { text: cText, size: cSize } = fitFontSize(caption, fontBold, fw - 36, 22, 12);
        const cw = fontBold.widthOfTextAtSize(cText, cSize);
        page.drawText(cText, {
          x: fx + (fw - cw) / 2,
          y: toY(fy + fh - 46),
          size: cSize,
          font: fontBold,
          color: PDF_PALETTE.inkDark,
        });
      }

      // Page number badge at bottom-right
      const pNum = String(panel.pageNum);
      const pwNum = fontBold.widthOfTextAtSize(pNum, 10);
      page.drawText(pNum, {
        x: fx + fw - 18 - pwNum,
        y: toY(fy + fh - 14),
        size: 10,
        font: fontBold,
        color: PDF_PALETTE.inkMuted,
      });
    };

    for (let i = 0; i < panels.length; i += 2) {
      const page = doc.addPage([pageW, pageH]);
      drawHalfPanel(page, 0, panels[i]);
      if (panels[i + 1]) {
        drawHalfPanel(page, halfW, panels[i + 1]);
      }

      if (config.showFoldGuides) {
        page.drawLine({
          start: { x: halfW, y: 12 },
          end: { x: halfW, y: pageH - 12 },
          thickness: 0.9,
          dashArray: [5, 4],
          color: PDF_PALETTE.lineSolid,
        });
      }
    }
  } else {
    // One-sheet 8-panel foldable zine (2 rows x 4 cols on Landscape)
    const page = doc.addPage([pageW, pageH]);
    const pw = pageW / 4;
    const ph = pageH / 2;

    const drawZinePanel = (
      col: number,
      rowFromTop: number,
      rotated: boolean,
      drawFn: (helpers: {
        box: (lx: number, ly: number, lw: number, lh: number) => {
          x: number;
          y: number;
          width: number;
          height: number;
        };
        drawTextCentered: (text: string, centerX: number, topY: number, size: number, bold: boolean, color: ReturnType<typeof rgb>) => void;
        drawImageCentered: (img: PDFImage, boxX: number, boxY: number, boxW: number, boxH: number) => void;
      }) => void
    ) => {
      const px = col * pw;
      const pyTop = rowFromTop * ph;

      const mapBox = (lx: number, lyTop: number, lw: number, lh: number) => {
        if (!rotated) {
          return {
            x: px + lx,
            y: toY(pyTop + lyTop + lh),
            width: lw,
            height: lh,
          };
        }
        return {
          x: px + (pw - lx - lw),
          y: toY(pyTop + (ph - lyTop - lh) + lh),
          width: lw,
          height: lh,
        };
      };

      const drawTextCentered = (
        text: string,
        lxCenter: number,
        lyTop: number,
        size: number,
        bold: boolean,
        color: ReturnType<typeof rgb>
      ) => {
        const font = bold ? fontBold : fontRegular;
        const safe = toWinAnsiSafe(text);
        const tw = font.widthOfTextAtSize(safe, size);
        if (!rotated) {
          page.drawText(safe, {
            x: px + lxCenter - tw / 2,
            y: toY(pyTop + lyTop),
            size,
            font,
            color,
          });
        } else {
          page.drawText(safe, {
            x: px + pw - lxCenter + tw / 2,
            y: toY(pyTop + ph - lyTop),
            size,
            font,
            color,
            rotate: degrees(180),
          });
        }
      };

      const drawImageCentered = (
        img: PDFImage,
        boxX: number,
        boxYTop: number,
        boxW: number,
        boxH: number
      ) => {
        const sc = Math.min(boxW / img.width, boxH / img.height);
        const dw = img.width * sc;
        const dh = img.height * sc;
        const lx = boxX + (boxW - dw) / 2;
        const lyTop = boxYTop + (boxH - dh) / 2;

        if (!rotated) {
          page.drawImage(img, {
            x: px + lx,
            y: toY(pyTop + lyTop + dh),
            width: dw,
            height: dh,
          });
        } else {
          // Bottom-left in rotated frame sits at (px + pw - lx, pageH - (pyTop + ph - lyTop))
          // Wait: in pdf-lib drawImage rotates counter-clockwise around its origin (x, y)!
          // Rotating width dw, height dh by 180 deg around (x, y) shifts drawn rect to [x - dw, x] x [y - dh, y].
          const targetRightX = px + (pw - lx);
          const targetHighestY = toY(pyTop + (ph - lyTop - dh));
          page.drawImage(img, {
            x: targetRightX,
            y: targetHighestY,
            width: dw,
            height: dh,
            rotate: degrees(180),
          });
        }
      };

      // Panel inner frame
      const frame = mapBox(12, 12, pw - 24, ph - 24);
      page.drawRectangle({
        x: frame.x,
        y: frame.y,
        width: frame.width,
        height: frame.height,
        color: PDF_PALETTE.white,
        borderColor: PDF_PALETTE.teal,
        borderWidth: 1.2,
      });

      drawFn({ box: mapBox, drawTextCentered, drawImageCentered });
    };

    const renderStoryZinePanel = (
      col: number,
      rowFromTop: number,
      rotated: boolean,
      pageNum: number,
      clipartId: string
    ) => {
      drawZinePanel(col, rowFromTop, rotated, ({ box, drawTextCentered, drawImageCentered }) => {
        const img = imageMap.get(clipartId);
        const item = getClipart(clipartId);
        const word = item ? formatClipartLabel(item) : '';

        if (img) {
          drawImageCentered(img, 24, 24, pw - 48, ph - 106);
        }

        if (config.captionMode === 'trace-word') {
          const lineBox = box(24, ph - 52, pw - 48, 2);
          page.drawRectangle({
            x: lineBox.x,
            y: lineBox.y,
            width: lineBox.width,
            height: 0.8,
            color: PDF_PALETTE.lineSolid,
          });
          const { text, size } = fitFontSize(word, fontBold, pw - 44, 18, 10);
          drawTextCentered(text, pw / 2, ph - 58, size, true, rgb(0.68, 0.74, 0.78));
        } else {
          const caption = formatMiniBookSentence(word, config.captionMode, {
            clipartId,
            customSentences: config.customSentences,
          });
          const { text, size } = fitFontSize(caption, fontBold, pw - 36, 15, 9);
          drawTextCentered(text, pw / 2, ph - 56, size, true, PDF_PALETTE.inkDark);
        }

        drawTextCentered(String(pageNum), pw - 26, ph - 22, 8.5, true, PDF_PALETTE.inkMuted);
      });
    };

    // Row 0 (top, rotated 180): Pages 6, 5, 4, 3
    renderStoryZinePanel(0, 0, true, 6, effectiveIds[5]);
    renderStoryZinePanel(1, 0, true, 5, effectiveIds[4]);
    renderStoryZinePanel(2, 0, true, 4, effectiveIds[3]);
    renderStoryZinePanel(3, 0, true, 3, effectiveIds[2]);

    // Row 1 (bottom, upright): Back Cover, Front Cover, Page 1, Page 2
    drawZinePanel(0, 1, false, ({ drawTextCentered }) => {
      if (isDecodable) {
        drawTextCentered('The End!', pw / 2, 68, 17, true, PDF_PALETTE.teal);
        drawTextCentered('I decoded this book!', pw / 2, 92, 9, false, PDF_PALETTE.inkDark);
        const { text: blendTxt, size: bSize } = fitFontSize(
          `Blend: ${focusWords.join(' · ')}`,
          fontBold,
          pw - 28,
          9,
          6.5
        );
        drawTextCentered(blendTxt, pw / 2, 134, bSize, true, PDF_PALETTE.inkDark);
        if (config.heartWords?.length) {
          const { text: hwTxt, size: hSize } = fitFontSize(
            `Heart: ${config.heartWords.join(', ')}`,
            fontRegular,
            pw - 28,
            8.5,
            6.5
          );
          drawTextCentered(hwTxt, pw / 2, 162, hSize, false, PDF_PALETTE.inkMuted);
        }
        drawTextCentered('kinderesl.com', pw / 2, ph - 24, 8, true, PDF_PALETTE.inkMuted);
      } else {
        drawTextCentered('The End!', pw / 2, 110, 18, true, PDF_PALETTE.teal);
        drawTextCentered('I read my mini-book!', pw / 2, 146, 10, false, PDF_PALETTE.inkDark);
        drawTextCentered('kinderesl.com', pw / 2, ph - 24, 8, true, PDF_PALETTE.inkMuted);
      }
    });

    drawZinePanel(1, 1, false, ({ box, drawTextCentered, drawImageCentered }) => {
      const banner = box(14, 14, pw - 28, 42);
      page.drawRectangle({
        x: banner.x,
        y: banner.y,
        width: banner.width,
        height: banner.height,
        color: PDF_PALETTE.tealSoft,
      });
      const { text, size } = fitFontSize(bookTitle, fontBold, pw - 36, 14, 9);
      drawTextCentered(text, pw / 2, 41, size, true, PDF_PALETTE.inkDark);

      if (isDecodable) {
        const { text: pTxt, size: pSize } = fitFontSize(
          config.focusSkill || 'CVC Decodable',
          fontBold,
          pw - 32,
          8,
          6.5
        );
        drawTextCentered(pTxt, pw / 2, 68, pSize, true, PDF_PALETTE.teal);
      }

      const coverImg = imageMap.get(effectiveIds[0]);
      if (coverImg) {
        drawImageCentered(
          coverImg,
          26,
          isDecodable ? 78 : 66,
          pw - 52,
          isDecodable ? ph - 146 : ph - 134
        );
      }
      drawTextCentered('By: ___________________', pw / 2, ph - 40, 9.5, true, PDF_PALETTE.inkDark);
      drawTextCentered('Fold into 8-page book', pw / 2, ph - 21, 7.5, false, PDF_PALETTE.inkMuted);
    });

    renderStoryZinePanel(2, 1, false, 1, effectiveIds[0]);
    renderStoryZinePanel(3, 1, false, 2, effectiveIds[1]);

    // Fold lines & center cut slit
    if (config.showFoldGuides) {
      for (const col of [1, 2, 3]) {
        const x = col * pw;
        page.drawLine({
          start: { x, y: 4 },
          end: { x, y: pageH - 4 },
          thickness: 0.7,
          dashArray: [3, 4],
          color: rgb(0.75, 0.8, 0.84),
        });
      }
      // Horizontal fold on outer segments
      page.drawLine({
        start: { x: 4, y: ph },
        end: { x: pw, y: ph },
        thickness: 0.7,
        dashArray: [3, 4],
        color: rgb(0.75, 0.8, 0.84),
      });
      page.drawLine({
        start: { x: 3 * pw, y: ph },
        end: { x: pageW - 4, y: ph },
        thickness: 0.7,
        dashArray: [3, 4],
        color: rgb(0.75, 0.8, 0.84),
      });

      // Center slit cut guide (col 1..3 along middle fold)
      page.drawLine({
        start: { x: pw, y: ph },
        end: { x: 3 * pw, y: ph },
        thickness: 1.8,
        dashArray: [6, 4],
        color: PDF_PALETTE.teal,
      });
      const slitLbl = '--- CUT CENTER SLIT ONLY ---';
      const sw = fontBold.widthOfTextAtSize(slitLbl, 7.5);
      page.drawRectangle({
        x: (pageW - sw - 12) / 2,
        y: ph - 5.5,
        width: sw + 12,
        height: 11,
        color: PDF_PALETTE.white,
      });
      page.drawText(slitLbl, {
        x: (pageW - sw) / 2,
        y: ph - 2.5,
        size: 7.5,
        font: fontBold,
        color: PDF_PALETTE.teal,
      });
    }
  }

  if (config.includeAudioQr) {
    stampAudioQrOnFirstPage(doc, {
      wordIdsOrNames: effectiveIds,
      title: bookTitle,
      fontBold,
    });
  }

  return doc.save();
}
