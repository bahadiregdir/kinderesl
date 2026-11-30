import { PDFDocument, StandardFonts, rgb, type PDFImage, type PDFPage } from 'pdf-lib';
import {
  fetchClipartBytesCached,
  formatClipartLabel,
  getClipart,
  type ClipartColorMode,
  type ClipartItem,
} from '@/lib/clipart';
import {
  PDF_PALETTE,
  drawHandwritingGuideLinesPdf,
  drawStandardSheetChromePdf,
  drawStartDotPdf,
  drawStrokeCommandsPdf,
  getPaperLabel,
  getSheetSize,
  toWinAnsiSafe,
  type PaperSizeOption,
} from '@/lib/pdf-stroke-utils';
import { buildListenSharePath } from '@/lib/audio';
import { drawAudioQrBadgePdf } from '@/lib/qr-pdf';
import { layoutNameStrokes } from '@/lib/tracing-strokes';

export type SoundBoxLayout = 'worksheet' | 'center-cards';
export type SoundBoxScaffold = 'blank' | 'first-sound' | 'trace';
export type SoundBoxCategory = 'all' | 'cvc' | 'digraphs' | 'blends' | 'vowel-teams';

export interface SoundBoxWordEntry {
  clipartId: string;
  word: string;
  phonemes: string[];
  category: Exclude<SoundBoxCategory, 'all'>;
}

export interface SoundBoxPreset {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  clipartIds: string[];
}

export interface SoundBoxesConfig {
  title: string;
  clipartIds: string[];
  layout: SoundBoxLayout;
  scaffold: SoundBoxScaffold;
  rowsPerPage: 4 | 5;
  showTapDots: boolean;
  showWriteLine: boolean;
  highlightVowels: boolean;
  showCutLines: boolean;
  includeAnswerKey: boolean;
  includeAudioQr?: boolean;
  paperSize: PaperSizeOption;
}

const SOUND_BOX_DICTIONARY: Record<
  string,
  { phonemes: string[]; category: Exclude<SoundBoxCategory, 'all'> }
> = {
  // Short A CVC
  cat: { phonemes: ['c', 'a', 't'], category: 'cvc' },
  hat: { phonemes: ['h', 'a', 't'], category: 'cvc' },
  bat: { phonemes: ['b', 'a', 't'], category: 'cvc' },
  mat: { phonemes: ['m', 'a', 't'], category: 'cvc' },
  rat: { phonemes: ['r', 'a', 't'], category: 'cvc' },
  bag: { phonemes: ['b', 'a', 'g'], category: 'cvc' },
  van: { phonemes: ['v', 'a', 'n'], category: 'cvc' },
  sad: { phonemes: ['s', 'a', 'd'], category: 'cvc' },

  // Short E CVC
  bed: { phonemes: ['b', 'e', 'd'], category: 'cvc' },
  pen: { phonemes: ['p', 'e', 'n'], category: 'cvc' },
  web: { phonemes: ['w', 'e', 'b'], category: 'cvc' },
  net: { phonemes: ['n', 'e', 't'], category: 'cvc' },

  // Short I CVC
  pig: { phonemes: ['p', 'i', 'g'], category: 'cvc' },
  wig: { phonemes: ['w', 'i', 'g'], category: 'cvc' },
  bib: { phonemes: ['b', 'i', 'b'], category: 'cvc' },
  bin: { phonemes: ['b', 'i', 'n'], category: 'cvc' },
  lid: { phonemes: ['l', 'i', 'd'], category: 'cvc' },
  sit: { phonemes: ['s', 'i', 't'], category: 'cvc' },

  // Short O CVC
  dog: { phonemes: ['d', 'o', 'g'], category: 'cvc' },
  log: { phonemes: ['l', 'o', 'g'], category: 'cvc' },
  pot: { phonemes: ['p', 'o', 't'], category: 'cvc' },
  mop: { phonemes: ['m', 'o', 'p'], category: 'cvc' },
  top: { phonemes: ['t', 'o', 'p'], category: 'cvc' },
  box: { phonemes: ['b', 'o', 'x'], category: 'cvc' },

  // Short U CVC
  bug: { phonemes: ['b', 'u', 'g'], category: 'cvc' },
  jug: { phonemes: ['j', 'u', 'g'], category: 'cvc' },
  bun: { phonemes: ['b', 'u', 'n'], category: 'cvc' },
  sun: { phonemes: ['s', 'u', 'n'], category: 'cvc' },
  cup: { phonemes: ['c', 'u', 'p'], category: 'cvc' },
  bus: { phonemes: ['b', 'u', 's'], category: 'cvc' },

  // Digraphs & Double Consonants
  fish: { phonemes: ['f', 'i', 'sh'], category: 'digraphs' },
  duck: { phonemes: ['d', 'u', 'ck'], category: 'digraphs' },
  sheep: { phonemes: ['sh', 'ee', 'p'], category: 'digraphs' },
  chick: { phonemes: ['ch', 'i', 'ck'], category: 'digraphs' },
  rock: { phonemes: ['r', 'o', 'ck'], category: 'digraphs' },
  bell: { phonemes: ['b', 'e', 'll'], category: 'digraphs' },
  wash: { phonemes: ['w', 'a', 'sh'], category: 'digraphs' },
  mouth: { phonemes: ['m', 'ou', 'th'], category: 'digraphs' },
  egg: { phonemes: ['e', 'gg'], category: 'digraphs' },
  shirt: { phonemes: ['sh', 'ir', 't'], category: 'digraphs' },

  // 4-Sound Blends (CCVC / CVCC) & R-controlled
  sled: { phonemes: ['s', 'l', 'e', 'd'], category: 'blends' },
  clap: { phonemes: ['c', 'l', 'a', 'p'], category: 'blends' },
  jump: { phonemes: ['j', 'u', 'm', 'p'], category: 'blends' },
  hand: { phonemes: ['h', 'a', 'n', 'd'], category: 'blends' },
  nest: { phonemes: ['n', 'e', 's', 't'], category: 'blends' },
  gift: { phonemes: ['g', 'i', 'f', 't'], category: 'blends' },
  wind: { phonemes: ['w', 'i', 'n', 'd'], category: 'blends' },
  truck: { phonemes: ['t', 'r', 'u', 'ck'], category: 'blends' },
  ant: { phonemes: ['a', 'n', 't'], category: 'blends' },
  dress: { phonemes: ['d', 'r', 'e', 'ss'], category: 'blends' },
  grass: { phonemes: ['g', 'r', 'a', 'ss'], category: 'blends' },
  snack: { phonemes: ['s', 'n', 'a', 'ck'], category: 'blends' },
  star: { phonemes: ['s', 't', 'ar'], category: 'blends' },
  storm: { phonemes: ['s', 't', 'or', 'm'], category: 'blends' },

  // Vowel Teams
  boat: { phonemes: ['b', 'oa', 't'], category: 'vowel-teams' },
  coat: { phonemes: ['c', 'oa', 't'], category: 'vowel-teams' },
  rain: { phonemes: ['r', 'ai', 'n'], category: 'vowel-teams' },
  leaf: { phonemes: ['l', 'ea', 'f'], category: 'vowel-teams' },
  boot: { phonemes: ['b', 'oo', 't'], category: 'vowel-teams' },
  book: { phonemes: ['b', 'oo', 'k'], category: 'vowel-teams' },
  foot: { phonemes: ['f', 'oo', 't'], category: 'vowel-teams' },
  bee: { phonemes: ['b', 'ee'], category: 'vowel-teams' },
  train: { phonemes: ['t', 'r', 'ai', 'n'], category: 'vowel-teams' },
  cloud: { phonemes: ['c', 'l', 'ou', 'd'], category: 'vowel-teams' },
};

const ALL_SOUND_BOX_WORDS: SoundBoxWordEntry[] = Object.entries(SOUND_BOX_DICTIONARY)
  .map(([clipartId, meta]) => {
    const item = getClipart(clipartId);
    if (!item) return null;
    return {
      clipartId,
      word: item.name.toLowerCase(),
      phonemes: meta.phonemes,
      category: meta.category,
    };
  })
  .filter((entry): entry is SoundBoxWordEntry => Boolean(entry));

const BY_ID = new Map(ALL_SOUND_BOX_WORDS.map((w) => [w.clipartId, w]));

export function isVowelPhoneme(phoneme: string): boolean {
  return /^(a|e|i|o|u|ee|ea|ai|oa|oo|ou|ar|er|ir|or|ur)$/i.test(phoneme.trim());
}

export function listSoundBoxWords(
  category: SoundBoxCategory = 'all',
  query = ''
): SoundBoxWordEntry[] {
  const q = query.trim().toLowerCase();
  return ALL_SOUND_BOX_WORDS.filter((entry) => {
    if (category !== 'all' && entry.category !== category) return false;
    if (!q) return true;
    return (
      entry.word.includes(q) ||
      entry.clipartId.includes(q) ||
      entry.phonemes.some((p) => p.includes(q))
    );
  });
}

export const SOUND_BOX_PRESETS: SoundBoxPreset[] = [
  {
    id: 'short-a',
    label: 'Short A CVC (5)',
    title: 'Short A Elkonin Sound Boxes',
    subtitle: 'Say It, Tap It, Map It (-at & -ag)',
    clipartIds: ['cat', 'hat', 'bat', 'mat', 'bag'],
  },
  {
    id: 'short-e',
    label: 'Short E (5)',
    title: 'Short E Elkonin Sound Boxes',
    subtitle: 'Say It, Tap It, Map It (-ed, -en, -et)',
    clipartIds: ['bed', 'pen', 'web', 'net', 'bell'],
  },
  {
    id: 'short-i',
    label: 'Short I CVC (5)',
    title: 'Short I Elkonin Sound Boxes',
    subtitle: 'Say It, Tap It, Map It (-ig, -ib, -in)',
    clipartIds: ['pig', 'wig', 'bib', 'bin', 'lid'],
  },
  {
    id: 'short-o',
    label: 'Short O (5)',
    title: 'Short O Elkonin Sound Boxes',
    subtitle: 'Say It, Tap It, Map It (-og, -ot, -op)',
    clipartIds: ['dog', 'log', 'pot', 'mop', 'rock'],
  },
  {
    id: 'short-u',
    label: 'Short U CVC (5)',
    title: 'Short U Elkonin Sound Boxes',
    subtitle: 'Say It, Tap It, Map It (-ug, -un, -up)',
    clipartIds: ['bug', 'sun', 'jug', 'cup', 'bus'],
  },
  {
    id: 'cvc-mix',
    label: 'Mixed CVC (8)',
    title: 'Mixed CVC Sound Boxes',
    subtitle: 'Say It, Tap It, Map It (a, e, i, o, u)',
    clipartIds: ['cat', 'pig', 'dog', 'bug', 'sun', 'bed', 'hat', 'bus'],
  },
  {
    id: 'digraphs',
    label: 'Digraphs sh/ch/ck (8)',
    title: 'Digraphs Elkonin Sound Boxes',
    subtitle: 'One box per phoneme: sh, ch, ck, ll, th',
    clipartIds: ['fish', 'duck', 'sheep', 'chick', 'rock', 'bell', 'wash', 'mouth'],
  },
  {
    id: 'blends',
    label: '4-Sound Blends (8)',
    title: 'Consonant Blends Sound Boxes',
    subtitle: 'Say It, Tap It, Map It (CCVC & CVCC)',
    clipartIds: ['sled', 'clap', 'jump', 'hand', 'nest', 'gift', 'wind', 'truck'],
  },
  {
    id: 'vowel-teams',
    label: 'Vowel Teams (8)',
    title: 'Vowel Teams Elkonin Sound Boxes',
    subtitle: 'Long vowel teams: oa, ai, ea, oo, ee',
    clipartIds: ['boat', 'coat', 'rain', 'leaf', 'boot', 'book', 'foot', 'bee'],
  },
];

export function resolveSoundBoxWords(clipartIds: string[]): SoundBoxWordEntry[] {
  const uniqueIds = Array.from(new Set(clipartIds)).filter((id) => BY_ID.has(id));
  const ids =
    uniqueIds.length > 0 ? uniqueIds.slice(0, 16) : SOUND_BOX_PRESETS[0].clipartIds;
  return ids
    .map((id) => BY_ID.get(id))
    .filter((entry): entry is SoundBoxWordEntry => Boolean(entry));
}

const VOWEL_SOFT = rgb(1, 0.96, 0.87);
const VOWEL_BORDER = rgb(0.84, 0.61, 0.17);

function drawPhonemeBoxes(
  page: PDFPage,
  pageH: number,
  options: {
    phonemes: string[];
    startX: number;
    topY: number;
    boxSize: number;
    scaffold: SoundBoxScaffold;
    highlightVowels: boolean;
    showTapDots: boolean;
    fontBold: Awaited<ReturnType<PDFDocument['embedFont']>>;
  }
) {
  const {
    phonemes,
    startX,
    topY,
    boxSize,
    scaffold,
    highlightVowels,
    showTapDots,
    fontBold,
  } = options;
  const toY = (yTop: number) => pageH - yTop;

  phonemes.forEach((phoneme, idx) => {
    const bx = startX + idx * boxSize;
    const isVowel = highlightVowels && isVowelPhoneme(phoneme);

    page.drawRectangle({
      x: bx,
      y: toY(topY + boxSize),
      width: boxSize,
      height: boxSize,
      color: isVowel ? VOWEL_SOFT : PDF_PALETTE.white,
      borderColor: isVowel ? VOWEL_BORDER : PDF_PALETTE.teal,
      borderWidth: 1.5,
    });

    if (scaffold === 'first-sound' && idx === 0) {
      const lbl = toWinAnsiSafe(phoneme.toLowerCase());
      const fSize = lbl.length > 1 ? Math.round(boxSize * 0.42) : Math.round(boxSize * 0.52);
      const lw = fontBold.widthOfTextAtSize(lbl, fSize);
      page.drawText(lbl, {
        x: bx + (boxSize - lw) / 2,
        y: toY(topY + boxSize * 0.68),
        size: fSize,
        font: fontBold,
        color: PDF_PALETTE.inkDark,
      });
    } else if (scaffold === 'trace') {
      const innerPad = Math.max(5, boxSize * 0.12);
      const traceH = boxSize * 0.6;
      const traceY = topY + boxSize * 0.16;
      const layout = layoutNameStrokes(phoneme.toLowerCase(), {
        boxX: bx + innerPad,
        boxY: traceY,
        boxWidth: boxSize - innerPad * 2,
        rowHeight: traceH,
        align: 'center',
      });
      const sw = Math.max(1.3, Math.min(2.1, layout.scale * 0.045));
      const dotR = Math.max(1.5, Math.min(2.2, layout.scale * 0.055));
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
    }

    if (showTapDots) {
      page.drawCircle({
        x: bx + boxSize / 2,
        y: toY(topY + boxSize + 13),
        size: 6.2,
        color: PDF_PALETTE.white,
        borderColor: PDF_PALETTE.teal,
        borderWidth: 1.4,
      });
    }
  });
}

export async function generateSoundBoxesPdf(
  config: SoundBoxesConfig,
  options: {
    colorMode?: ClipartColorMode;
    loadClipartBytes?: (item: ClipartItem) => Promise<Uint8Array>;
  } = {}
): Promise<Uint8Array> {
  const loadClipart =
    options.loadClipartBytes ??
    ((item) => fetchClipartBytesCached(item, '', options.colorMode ?? 'bw'));

  const entries = resolveSoundBoxWords(config.clipartIds);
  const { width: pageW, height: pageH } = getSheetSize(config.paperSize, 'portrait');
  const toY = (yTop: number) => pageH - yTop;
  const safeTitle = toWinAnsiSafe(config.title) || 'Elkonin Sound Boxes';

  const doc = await PDFDocument.create();
  doc.setTitle(`${safeTitle} - KinderESL`);
  doc.setAuthor('KinderESL Educational Resources');
  doc.setCreator('KinderESL Elkonin Sound Boxes Generator');

  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  const imageMap = new Map<string, PDFImage>();
  await Promise.all(
    entries.map(async (entry) => {
      if (imageMap.has(entry.clipartId)) return;
      const item = getClipart(entry.clipartId);
      if (!item) return;
      const bytes = await loadClipart(item);
      imageMap.set(entry.clipartId, await doc.embedPng(bytes));
    })
  );

  if (config.layout === 'worksheet') {
    const perPage = config.rowsPerPage;
    const totalPages = Math.max(1, Math.ceil(entries.length / perPage));
    const marginX = 38;
    const topHeaderY = 38;
    const bottomFooterY = pageH - 28;
    const contentTop = 104;
    const contentBottom = bottomFooterY - 20;

    for (let p = 0; p < totalPages; p++) {
      const page = doc.addPage([pageW, pageH]);
      const pageEntries = entries.slice(p * perPage, (p + 1) * perPage);
      const heading =
        totalPages > 1 ? `${safeTitle} (${p + 1}/${totalPages})` : safeTitle;
      const subtitle = config.showWriteLine
        ? 'Say the word, tap each dot, map one sound per box, then write it.'
        : 'Say the picture word, tap each dot, and map one sound per box.';

      drawStandardSheetChromePdf(page, {
        pageW,
        pageH,
        marginX,
        topHeaderY,
        bottomFooterY,
        title: heading,
        subtitle,
        paperSize: config.paperSize,
        fontBold,
        fontRegular,
      });

      // Step legend strip below subtitle
      const steps = config.showWriteLine
        ? ['1. Say It', '2. Tap & Map Sounds', '3. Write the Word']
        : ['1. Say It', '2. Tap & Map Sounds'];
      let pillX = marginX;
      steps.forEach((lbl) => {
        const lw = fontBold.widthOfTextAtSize(lbl, 8.5);
        const pw = lw + 16;
        page.drawRectangle({
          x: pillX,
          y: toY(topHeaderY + 58),
          width: pw,
          height: 16,
          color: PDF_PALETTE.tealSoft,
          borderColor: PDF_PALETTE.tealBorder,
          borderWidth: 0.8,
        });
        page.drawText(lbl, {
          x: pillX + 8,
          y: toY(topHeaderY + 53),
          size: 8.5,
          font: fontBold,
          color: PDF_PALETTE.teal,
        });
        pillX += pw + 8;
      });

      if (config.includeAudioQr && p === 0) {
        const listenPath = buildListenSharePath(
          entries.map((e) => e.clipartId),
          safeTitle
        );
        drawAudioQrBadgePdf(page, pageH, {
          url: `https://kinderesl.com${listenPath}`,
          x: pageW - marginX - 42,
          yTop: topHeaderY + 48,
          qrSize: 34,
          label: 'Scan & Listen',
          fontBold,
        });
      }

      const rowGap = 10;
      const usableH = contentBottom - contentTop;
      const rowH = (usableH - rowGap * (perPage - 1)) / perPage;
      const rowW = pageW - marginX * 2;

      pageEntries.forEach((entry, idx) => {
        const globalIdx = p * perPage + idx + 1;
        const ry = contentTop + idx * (rowH + rowGap);

        page.drawRectangle({
          x: marginX,
          y: toY(ry + rowH),
          width: rowW,
          height: rowH,
          color: PDF_PALETTE.white,
          borderColor: PDF_PALETTE.tealBorder,
          borderWidth: 1.1,
        });

        // Row number badge
        page.drawText(`${globalIdx}.`, {
          x: marginX + 10,
          y: toY(ry + 20),
          size: 11,
          font: fontBold,
          color: PDF_PALETTE.teal,
        });

        // Clipart box on left
        const picSize = Math.min(rowH - 18, perPage === 4 ? 92 : 76);
        const picX = marginX + 26;
        const picY = ry + (rowH - picSize) / 2;
        const img = imageMap.get(entry.clipartId);
        if (img) {
          const sc = Math.min(picSize / img.width, picSize / img.height);
          const dw = img.width * sc;
          const dh = img.height * sc;
          page.drawImage(img, {
            x: picX + (picSize - dw) / 2,
            y: toY(picY + (picSize + dh) / 2),
            width: dw,
            height: dh,
          });
        }

        const afterPicX = picX + picSize + 18;
        const writeAreaW = config.showWriteLine ? 148 : 0;
        const gapToWrite = config.showWriteLine ? 18 : 0;
        const boxesZoneW = rowW - (afterPicX - marginX) - writeAreaW - gapToWrite - 14;

        const maxBoxByH = rowH - (config.showTapDots ? 36 : 20);
        const maxBoxByW = boxesZoneW / Math.max(entry.phonemes.length, 3);
        const boxSize = Math.min(52, maxBoxByH, maxBoxByW);
        const totalBoxesW = boxSize * entry.phonemes.length;
        const boxesStartX = afterPicX + Math.max(0, (boxesZoneW - totalBoxesW) / 2);
        const tapOffset = config.showTapDots ? 9 : 0;
        const boxesTopY = ry + (rowH - boxSize) / 2 - tapOffset;

        drawPhonemeBoxes(page, pageH, {
          phonemes: entry.phonemes,
          startX: boxesStartX,
          topY: boxesTopY,
          boxSize,
          scaffold: config.scaffold,
          highlightVowels: config.highlightVowels,
          showTapDots: config.showTapDots,
          fontBold,
        });

        if (config.showWriteLine) {
          const wx = marginX + rowW - writeAreaW - 14;
          const wh = Math.min(48, boxSize);
          const wy = ry + (rowH - wh) / 2;
          drawHandwritingGuideLinesPdf(page, pageH, {
            x: wx,
            y: wy,
            width: writeAreaW,
            height: wh,
          });
        }
      });
    }
  } else {
    // Center Mats (2x2 = 4 reusable cards per Portrait sheet)
    const cols = 2;
    const rows = 2;
    const perPage = 4;
    const totalPages = Math.max(1, Math.ceil(entries.length / perPage));
    const marginX = 36;
    const topHeaderY = 38;
    const gridTop = 72;
    const bottomFooterY = pageH - 28;
    const gap = 16;
    const usableW = pageW - marginX * 2;
    const usableH = bottomFooterY - 14 - gridTop;
    const cardW = (usableW - gap) / cols;
    const cardH = (usableH - gap) / rows;
    const paperLabel = getPaperLabel(config.paperSize);

    for (let p = 0; p < totalPages; p++) {
      const page = doc.addPage([pageW, pageH]);
      const pageEntries = entries.slice(p * perPage, (p + 1) * perPage);
      const heading =
        totalPages > 1 ? `${safeTitle} (${p + 1}/${totalPages})` : safeTitle;

      page.drawText(heading, {
        x: marginX,
        y: toY(topHeaderY),
        size: 16,
        font: fontBold,
        color: PDF_PALETTE.inkDark,
      });
      const rightTag = `${paperLabel}  |  KinderESL.com`;
      const tagW = fontRegular.widthOfTextAtSize(rightTag, 8.5);
      page.drawText(rightTag, {
        x: pageW - marginX - tagW,
        y: toY(topHeaderY - 1),
        size: 8.5,
        font: fontRegular,
        color: PDF_PALETTE.inkMuted,
      });
      page.drawLine({
        start: { x: marginX, y: toY(topHeaderY + 15) },
        end: { x: pageW - marginX, y: toY(topHeaderY + 15) },
        thickness: 1.3,
        color: PDF_PALETTE.teal,
      });

      pageEntries.forEach((entry, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cardX = marginX + col * (cardW + gap);
        const cardY = gridTop + row * (cardH + gap);

        page.drawRectangle({
          x: cardX,
          y: toY(cardY + cardH),
          width: cardW,
          height: cardH,
          color: PDF_PALETTE.white,
          borderColor: PDF_PALETTE.teal,
          borderWidth: 1.6,
        });
        page.drawRectangle({
          x: cardX + 1.5,
          y: toY(cardY + 7.5),
          width: cardW - 3,
          height: 6,
          color: PDF_PALETTE.tealSoft,
        });

        const img = imageMap.get(entry.clipartId);
        const bottomReserve =
          78 + (config.showTapDots ? 18 : 0) + (config.showWriteLine ? 44 : 0);
        const imgAreaW = cardW - 40;
        const imgAreaH = Math.max(60, cardH - bottomReserve - 24);
        if (img) {
          const sc = Math.min(imgAreaW / img.width, imgAreaH / img.height);
          const dw = img.width * sc;
          const dh = img.height * sc;
          page.drawImage(img, {
            x: cardX + (cardW - dw) / 2,
            y: toY(cardY + 18 + (imgAreaH + dh) / 2),
            width: dw,
            height: dh,
          });
        }

        const boxSize = Math.min(48, (cardW - 36) / Math.max(entry.phonemes.length, 3));
        const totalBoxesW = boxSize * entry.phonemes.length;
        const boxesStartX = cardX + (cardW - totalBoxesW) / 2;
        const boxesTopY =
          cardY +
          cardH -
          (config.showWriteLine ? 52 : 18) -
          (config.showTapDots ? 20 : 6) -
          boxSize;

        drawPhonemeBoxes(page, pageH, {
          phonemes: entry.phonemes,
          startX: boxesStartX,
          topY: boxesTopY,
          boxSize,
          scaffold: config.scaffold,
          highlightVowels: config.highlightVowels,
          showTapDots: config.showTapDots,
          fontBold,
        });

        if (config.showWriteLine) {
          drawHandwritingGuideLinesPdf(page, pageH, {
            x: cardX + 24,
            y: cardY + cardH - 42,
            width: cardW - 48,
            height: 28,
          });
        }
      });

      if (config.showCutLines) {
        const cx = marginX + cardW + gap * 0.5;
        page.drawLine({
          start: { x: cx, y: toY(gridTop - 4) },
          end: { x: cx, y: toY(gridTop + rows * cardH + gap + 4) },
          thickness: 0.75,
          dashArray: [4, 4],
          color: rgb(0.65, 0.73, 0.76),
        });
        const ry = gridTop + cardH + gap * 0.5;
        page.drawLine({
          start: { x: marginX - 4, y: toY(ry) },
          end: { x: pageW - marginX + 4, y: toY(ry) },
          thickness: 0.75,
          dashArray: [4, 4],
          color: rgb(0.65, 0.73, 0.76),
        });
      }

      const footerText =
        'Laminate center mats for counters, magnetic letters, and dry-erase markers  |  KinderESL.com';
      const fw = fontRegular.widthOfTextAtSize(footerText, 8);
      page.drawText(footerText, {
        x: (pageW - fw) / 2,
        y: toY(bottomFooterY + 4),
        size: 8,
        font: fontRegular,
        color: PDF_PALETTE.inkMuted,
      });
    }
  }

  if (config.includeAnswerKey) {
    const keyPage = doc.addPage([pageW, pageH]);
    const bottomFooterY = pageH - 28;
    drawStandardSheetChromePdf(keyPage, {
      pageW,
      pageH,
      marginX: 40,
      topHeaderY: 38,
      bottomFooterY,
      title: `Teacher Answer Key: ${safeTitle}`,
      subtitle: `Phoneme mapping (one sound per box) for all ${entries.length} words.`,
      paperSize: config.paperSize,
      fontBold,
      fontRegular,
    });

    const keyCols = 2;
    const keyMarginX = 40;
    const keyColW = (pageW - keyMarginX * 2 - 16) / keyCols;
    const keyRowH = 44;
    const keyStartY = 102;

    entries.slice(0, 16).forEach((entry, idx) => {
      const col = Math.floor(idx / 8);
      const row = idx % 8;
      const kx = keyMarginX + col * (keyColW + 16);
      const ky = keyStartY + row * (keyRowH + 8);

      keyPage.drawRectangle({
        x: kx,
        y: toY(ky + keyRowH),
        width: keyColW,
        height: keyRowH,
        color: row % 2 === 0 ? PDF_PALETTE.tealSoft : PDF_PALETTE.white,
        borderColor: PDF_PALETTE.tealBorder,
        borderWidth: 0.85,
      });

      const img = imageMap.get(entry.clipartId);
      if (img) {
        const s = Math.min(26 / img.width, 26 / img.height);
        const iw = img.width * s;
        const ih = img.height * s;
        keyPage.drawImage(img, {
          x: kx + 10 + (26 - iw) / 2,
          y: toY(ky + keyRowH / 2 + ih / 2),
          width: iw,
          height: ih,
        });
      }

      const label = formatClipartLabel(getClipart(entry.clipartId) ?? { name: entry.word } as ClipartItem);
      keyPage.drawText(`${idx + 1}. ${toWinAnsiSafe(label)}`, {
        x: kx + 42,
        y: toY(ky + keyRowH / 2 + 4),
        size: 10.5,
        font: fontBold,
        color: PDF_PALETTE.inkDark,
      });

      // Phoneme boxes on right side of key row
      const kBoxSize = 20;
      const kTotalW = kBoxSize * entry.phonemes.length;
      const kStartX = kx + keyColW - kTotalW - 10;
      const kTopY = ky + (keyRowH - kBoxSize) / 2;

      entry.phonemes.forEach((ph, pIdx) => {
        const bx = kStartX + pIdx * kBoxSize;
        const isV = config.highlightVowels && isVowelPhoneme(ph);
        keyPage.drawRectangle({
          x: bx,
          y: toY(kTopY + kBoxSize),
          width: kBoxSize,
          height: kBoxSize,
          color: isV ? VOWEL_SOFT : PDF_PALETTE.white,
          borderColor: isV ? VOWEL_BORDER : PDF_PALETTE.teal,
          borderWidth: 1,
        });
        const phText = toWinAnsiSafe(ph);
        const pw = fontBold.widthOfTextAtSize(phText, 9.5);
        keyPage.drawText(phText, {
          x: bx + (kBoxSize - pw) / 2,
          y: toY(kTopY + kBoxSize * 0.68),
          size: 9.5,
          font: fontBold,
          color: PDF_PALETTE.inkDark,
        });
      });
    });
  }

  return doc.save();
}
