import { PDFDocument, StandardFonts, rgb, type PDFImage } from 'pdf-lib';
import {
  fetchClipartBytesCached,
  getClipart,
  type ClipartColorMode,
} from '@/lib/clipart';
import {
  PDF_PALETTE,
  drawHandwritingGuideLinesPdf,
  drawStandardSheetChromePdf,
  getSheetSize,
  toWinAnsiSafe,
  type PaperSizeOption,
} from '@/lib/pdf-stroke-utils';

export interface SentenceItem {
  sentence: string;
  clipartId?: string;
}

export interface SentencePreset {
  id: string;
  label: string;
  title: string;
  items: SentenceItem[];
}

export const SENTENCE_PRESETS: SentencePreset[] = [
  {
    id: 'farm',
    label: 'Farm Sentences (3)',
    title: 'Farm Cut & Paste Sentence Builder',
    items: [
      { sentence: 'I see a big cow.', clipartId: 'cow' },
      { sentence: 'The pink pig can run.', clipartId: 'pig' },
      { sentence: 'A yellow duck can swim.', clipartId: 'duck' },
    ],
  },
  {
    id: 'weather',
    label: 'Weather & Seasons (3)',
    title: 'Weather Cut & Paste Sentences',
    items: [
      { sentence: 'It is sunny today.', clipartId: 'sun' },
      { sentence: 'I see a bright rainbow.', clipartId: 'rainbow' },
      { sentence: 'Look at the white cloud.', clipartId: 'cloud' },
    ],
  },
  {
    id: 'classroom',
    label: 'Classroom & School (3)',
    title: 'School Cut & Paste Sentences',
    items: [
      { sentence: 'This is my red book.', clipartId: 'book' },
      { sentence: 'I have a yellow pencil.', clipartId: 'pencil' },
      { sentence: 'I like my green bag.', clipartId: 'backpack' },
    ],
  },
  {
    id: 'food',
    label: 'Food & Snacks (3)',
    title: 'Food Cut & Paste Sentences',
    items: [
      { sentence: 'I like red apples.', clipartId: 'apple' },
      { sentence: 'She has a sweet banana.', clipartId: 'banana' },
      { sentence: 'We eat warm pizza.', clipartId: 'pizza' },
    ],
  },
];

export interface SentenceBuilderConfig {
  title: string;
  items: SentenceItem[];
  paperSize: PaperSizeOption;
  colorMode: ClipartColorMode;
  includeWriteLine: boolean;
  seed?: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function tokenizeSentence(sentence: string): string[] {
  const safe = toWinAnsiSafe(sentence).trim();
  if (!safe) return ['I', 'see', 'a', 'cat.'];
  return safe.split(/\s+/).slice(0, 7);
}

export function buildShuffledTiles(
  items: SentenceItem[],
  seed = 1
): Array<{ words: string[]; scrambled: string[]; clipartId?: string }> {
  const rng = mulberry32(seed);
  return items.slice(0, 3).map((item) => {
    const words = tokenizeSentence(item.sentence);
    const scrambled = [...words];
    if (scrambled.length > 1) {
      for (let i = scrambled.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [scrambled[i], scrambled[j]] = [scrambled[j], scrambled[i]];
      }
      if (scrambled.join(' ') === words.join(' ')) {
        [scrambled[0], scrambled[scrambled.length - 1]] = [
          scrambled[scrambled.length - 1],
          scrambled[0],
        ];
      }
    }
    return { words, scrambled, clipartId: item.clipartId };
  });
}

export async function generateSentenceBuilderPdf(
  config: SentenceBuilderConfig
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  const { width: pageW, height: pageH } = getSheetSize(config.paperSize, 'portrait');
  const toY = (yTop: number) => pageH - yTop;
  const page = doc.addPage([pageW, pageH]);
  const marginX = 34;
  const contentW = pageW - marginX * 2;

  drawStandardSheetChromePdf(page, {
    pageW,
    pageH,
    marginX,
    topHeaderY: 36,
    bottomFooterY: pageH - 28,
    title: config.title || 'Cut & Paste Sentence Builder',
    subtitle: 'Cut out the word tiles at the bottom, glue them in order, then write the sentence!',
    paperSize: config.paperSize,
    fontBold,
    fontRegular,
  });

  const rows = buildShuffledTiles(config.items, config.seed ?? 1);
  const embeddedImages: Array<PDFImage | null> = [];
  for (const r of rows) {
    const item = r.clipartId ? getClipart(r.clipartId) : undefined;
    if (item) {
      const bytes = await fetchClipartBytesCached(item, config.colorMode);
      if (bytes) {
        try {
          embeddedImages.push(await doc.embedPng(bytes));
        } catch {
          embeddedImages.push(null);
        }
      } else {
        embeddedImages.push(null);
      }
    } else {
      embeddedImages.push(null);
    }
  }

  const workTop = 90;
  const cutAreaH = 178;
  const workAreaH = pageH - 46 - cutAreaH - workTop;
  const rowGap = 12;
  const rowH = (workAreaH - rowGap * (rows.length - 1)) / rows.length;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const ry = workTop + i * (rowH + rowGap);

    page.drawRectangle({
      x: marginX,
      y: toY(ry + rowH),
      width: contentW,
      height: rowH,
      color: rgb(1, 1, 1),
      borderColor: PDF_PALETTE.tealBorder,
      borderWidth: 1.2,
    });

    // Number badge
    page.drawText(`${i + 1}.`, {
      x: marginX + 10,
      y: toY(ry + 20),
      size: 12,
      font: fontBold,
      color: PDF_PALETTE.teal,
    });

    // Optional clipart on left
    const img = embeddedImages[i];
    const picAreaW = img ? 74 : 0;
    if (img) {
      const dims = img.scale(1);
      const scale = Math.min(56 / dims.width, 56 / dims.height);
      const dw = dims.width * scale;
      const dh = dims.height * scale;
      page.drawImage(img, {
        x: marginX + 26 + (56 - dw) / 2,
        y: toY(ry + 16 + dh),
        width: dw,
        height: dh,
      });
    }

    const innerX = marginX + 28 + picAreaW;
    const innerW = contentW - (28 + picAreaW) - 14;
    const boxGap = 6;
    const boxW = (innerW - boxGap * (row.words.length - 1)) / row.words.length;
    const boxH = config.includeWriteLine ? 38 : 48;

    for (let w = 0; w < row.words.length; w++) {
      const bx = innerX + w * (boxW + boxGap);
      page.drawRectangle({
        x: bx,
        y: toY(ry + 14 + boxH),
        width: boxW,
        height: boxH,
        color: PDF_PALETTE.tealSoft,
        borderColor: PDF_PALETTE.teal,
        borderWidth: 1,
      });
    }

    if (config.includeWriteLine) {
      drawHandwritingGuideLinesPdf(page, pageH, {
        x: innerX,
        y: ry + 14 + boxH + 14,
        width: innerW,
        height: Math.max(36, rowH - boxH - 40),
      });
    }
  }

  // Bottom scissor cut-out tiles
  const cutLineY = pageH - 46 - cutAreaH + 6;
  page.drawLine({
    start: { x: marginX, y: toY(cutLineY) },
    end: { x: pageW - marginX, y: toY(cutLineY) },
    thickness: 1,
    dashArray: [6, 4],
    color: PDF_PALETTE.inkMuted,
  });
  page.drawText('CUT OUT THE WORD TILES BELOW:', {
    x: marginX,
    y: toY(cutLineY + 14),
    size: 8.5,
    font: fontBold,
    color: PDF_PALETTE.teal,
  });

  const tilesTop = cutLineY + 22;
  const tileRowH = 38;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const ty = tilesTop + i * (tileRowH + 8);
    const tileGap = 6;
    const tileW = (contentW - 22 - tileGap * (row.scrambled.length - 1)) / row.scrambled.length;

    page.drawText(`${i + 1})`, {
      x: marginX,
      y: toY(ty + tileRowH / 2 + 4),
      size: 10,
      font: fontBold,
      color: PDF_PALETTE.inkMuted,
    });

    for (let w = 0; w < row.scrambled.length; w++) {
      const tx = marginX + 20 + w * (tileW + tileGap);
      page.drawRectangle({
        x: tx,
        y: toY(ty + tileRowH),
        width: tileW,
        height: tileRowH,
        color: rgb(1, 1, 1),
        borderColor: PDF_PALETTE.inkDark,
        borderDashArray: [4, 3],
        borderWidth: 1,
      });
      const word = row.scrambled[w];
      const fSize = word.length > 8 ? 11 : 13;
      const ww = fontBold.widthOfTextAtSize(word, fSize);
      page.drawText(word, {
        x: tx + Math.max(4, (tileW - ww) / 2),
        y: toY(ty + tileRowH / 2 + 4.5),
        size: fSize,
        font: fontBold,
        color: PDF_PALETTE.inkDark,
      });
    }
  }

  return doc.save();
}
