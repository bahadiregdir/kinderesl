import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  PDF_PALETTE,
  drawHandwritingGuideLinesPdf,
  drawStandardSheetChromePdf,
  drawStrokeCommandsPdf,
  getSheetSize,
  layoutRepeatedSlotStrokes,
  toWinAnsiSafe,
  type PaperSizeOption,
} from '@/lib/pdf-stroke-utils';

export interface SightWordPreset {
  id: string;
  label: string;
  words: string[];
}

export const SIGHT_WORD_PRESETS: SightWordPreset[] = [
  {
    id: 'pre-primer',
    label: 'Dolch Pre-Primer (6)',
    words: ['the', 'and', 'see', 'look', 'play', 'can'],
  },
  {
    id: 'primer',
    label: 'Dolch Primer (6)',
    words: ['all', 'eat', 'like', 'said', 'want', 'with'],
  },
  {
    id: 'pronouns',
    label: 'Pronouns & Verbs (6)',
    words: ['she', 'they', 'have', 'here', 'come', 'make'],
  },
  {
    id: 'fry-first',
    label: 'Fry First Words (6)',
    words: ['you', 'that', 'was', 'for', 'are', 'this'],
  },
];

const DISTRACTOR_POOL = [
  'the', 'and', 'see', 'look', 'play', 'can', 'you', 'for', 'was', 'are',
  'like', 'said', 'have', 'here', 'come', 'with', 'they', 'this', 'that', 'she',
  'not', 'but', 'all', 'out', 'one', 'two', 'big', 'red', 'run', 'jump',
];

export interface SightWordConfig {
  words: string[];
  paperSize: PaperSizeOption;
  includeCutAndPaste: boolean;
  seed?: number;
}

export interface SightWordPageData {
  word: string;
  findGrid: string[];
  scrambledLetters: string[];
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

export function normalizeSightWords(raw: string): string[] {
  const tokens = raw
    .split(/[\n,;]+/)
    .map((w) => toWinAnsiSafe(w).toLowerCase().replace(/[^a-z'-]/g, ''))
    .filter((w) => w.length >= 1 && w.length <= 12);
  const unique = Array.from(new Set(tokens));
  return (unique.length > 0 ? unique : ['the']).slice(0, 8);
}

export function buildSightWordPageData(word: string, seed = 1): SightWordPageData {
  const clean = word.trim().toLowerCase() || 'the';
  const rng = mulberry32(seed + clean.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0));

  const distractors = DISTRACTOR_POOL.filter((w) => w !== clean);
  const cells: string[] = [];
  for (let i = 0; i < 8; i++) cells.push(clean);
  for (let i = 0; i < 16; i++) {
    cells.push(distractors[Math.floor(rng() * distractors.length)]);
  }
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }

  const letters = clean.split('');
  const scrambled = [...letters];
  if (scrambled.length > 1) {
    for (let i = scrambled.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [scrambled[i], scrambled[j]] = [scrambled[j], scrambled[i]];
    }
    if (scrambled.join('') === clean) {
      [scrambled[0], scrambled[scrambled.length - 1]] = [
        scrambled[scrambled.length - 1],
        scrambled[0],
      ];
    }
  }

  return {
    word: clean,
    findGrid: cells,
    scrambledLetters: scrambled,
  };
}

export async function generateSightWordPdf(config: SightWordConfig): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  const { width: pageW, height: pageH } = getSheetSize(config.paperSize, 'portrait');
  const toY = (yTop: number) => pageH - yTop;
  const marginX = 36;
  const contentW = pageW - marginX * 2;
  const words = config.words.slice(0, 8);

  for (let idx = 0; idx < words.length; idx++) {
    const data = buildSightWordPageData(words[idx], (config.seed ?? 1) + idx * 17);
    const page = doc.addPage([pageW, pageH]);

    drawStandardSheetChromePdf(page, {
      pageW,
      pageH,
      marginX,
      topHeaderY: 34,
      bottomFooterY: pageH - 26,
      title: `Sight Word Practice: "${data.word}"`,
      subtitle: 'Read it, trace & write it, find & circle it, then build it!',
      paperSize: config.paperSize,
      fontBold,
      fontRegular,
    });

    // Section 1: Read & Rainbow-Color It
    const sec1Top = 86;
    const sec1H = 88;
    page.drawRectangle({
      x: marginX,
      y: toY(sec1Top + sec1H),
      width: contentW,
      height: sec1H,
      color: PDF_PALETTE.tealSoft,
      borderColor: PDF_PALETTE.tealBorder,
      borderWidth: 1,
    });
    page.drawText('1. READ & COLOR IT', {
      x: marginX + 12,
      y: toY(sec1Top + 16),
      size: 9.5,
      font: fontBold,
      color: PDF_PALETTE.teal,
    });

    const bigFontSize = data.word.length > 7 ? 42 : 52;
    const wordW = fontBold.widthOfTextAtSize(data.word, bigFontSize);
    page.drawText(data.word, {
      x: marginX + (contentW - wordW) / 2,
      y: toY(sec1Top + 68),
      size: bigFontSize,
      font: fontBold,
      color: rgb(0.75, 0.83, 0.84),
    });

    // Section 2: Trace & Write It
    const sec2Top = sec1Top + sec1H + 14;
    page.drawText('2. TRACE & WRITE IT', {
      x: marginX,
      y: toY(sec2Top + 10),
      size: 9.5,
      font: fontBold,
      color: PDF_PALETTE.teal,
    });

    const rowH = 54;
    for (let r = 0; r < 2; r++) {
      const boxY = sec2Top + 18 + r * (rowH + 14);
      const box = { x: marginX, y: boxY, width: contentW, height: rowH };
      drawHandwritingGuideLinesPdf(page, pageH, box);

      const repeatCount = data.word.length >= 6 ? 3 : 4;
      const traceCount = r === 0 ? repeatCount : 1;
      const layout = layoutRepeatedSlotStrokes(data.word, repeatCount, {
        boxX: box.x,
        boxY: box.y,
        boxWidth: box.width,
        rowHeight: box.height,
      });

      const slotW = box.width / repeatCount;
      for (const strokePath of layout.strokes) {
        if (r === 1 && strokePath.commands[0]?.type === 'M' && strokePath.commands[0].x > box.x + slotW) {
          continue;
        }
        drawStrokeCommandsPdf(page, pageH, strokePath.commands, {
          lineWidth: 2,
          color: r === 0 ? PDF_PALETTE.traceDark : PDF_PALETTE.traceLight,
          dashed: true,
        });
      }
      if (traceCount === 1) {
        page.drawText('Write on your own ->', {
          x: box.x + slotW + 10,
          y: toY(box.y + 18),
          size: 8.5,
          font: fontRegular,
          color: PDF_PALETTE.inkMuted,
        });
      }
    }

    // Section 3: Find & Circle It (4x6 grid)
    const sec3Top = sec2Top + 18 + 2 * (rowH + 14) + 8;
    page.drawText(`3. FIND & CIRCLE "${data.word.toUpperCase()}" (8 TIMES)`, {
      x: marginX,
      y: toY(sec3Top + 10),
      size: 9.5,
      font: fontBold,
      color: PDF_PALETTE.teal,
    });

    const gridTop = sec3Top + 18;
    const cols = 6;
    const gridRows = 4;
    const cellW = contentW / cols;
    const cellH = 38;

    for (let i = 0; i < data.findGrid.length; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const cx = marginX + c * cellW;
      const cy = gridTop + r * cellH;
      page.drawRectangle({
        x: cx,
        y: toY(cy + cellH),
        width: cellW,
        height: cellH,
        color: rgb(1, 1, 1),
        borderColor: PDF_PALETTE.lineSolid,
        borderWidth: 0.9,
      });
      const label = data.findGrid[i];
      const lw = fontBold.widthOfTextAtSize(label, 14);
      page.drawText(label, {
        x: cx + (cellW - lw) / 2,
        y: toY(cy + cellH / 2 + 5),
        size: 14,
        font: fontBold,
        color: PDF_PALETTE.inkDark,
      });
    }

    // Section 4: Build It (Glue Boxes + Cut Tiles) OR Write a Sentence
    const sec4Top = gridTop + gridRows * cellH + 16;
    if (config.includeCutAndPaste) {
      page.drawText('4. CUT & GLUE THE LETTERS IN ORDER', {
        x: marginX,
        y: toY(sec4Top + 10),
        size: 9.5,
        font: fontBold,
        color: PDF_PALETTE.teal,
      });

      const letterCount = data.scrambledLetters.length;
      const tileSize = Math.min(46, (contentW - (letterCount - 1) * 10) / letterCount);
      const totalTilesW = letterCount * tileSize + (letterCount - 1) * 10;
      const startX = marginX + (contentW - totalTilesW) / 2;

      // Glue boxes
      for (let i = 0; i < letterCount; i++) {
        const bx = startX + i * (tileSize + 10);
        page.drawRectangle({
          x: bx,
          y: toY(sec4Top + 20 + tileSize),
          width: tileSize,
          height: tileSize,
          color: rgb(0.98, 0.99, 0.99),
          borderColor: PDF_PALETTE.teal,
          borderWidth: 1.2,
        });
      }

      // Dashed scissor cut line + cut tiles below
      const cutLineY = sec4Top + 20 + tileSize + 14;
      page.drawLine({
        start: { x: marginX, y: toY(cutLineY) },
        end: { x: pageW - marginX, y: toY(cutLineY) },
        thickness: 0.9,
        dashArray: [5, 4],
        color: PDF_PALETTE.inkMuted,
      });

      const cutTop = cutLineY + 12;
      for (let i = 0; i < letterCount; i++) {
        const bx = startX + i * (tileSize + 10);
        page.drawRectangle({
          x: bx,
          y: toY(cutTop + tileSize),
          width: tileSize,
          height: tileSize,
          color: rgb(1, 1, 1),
          borderColor: PDF_PALETTE.inkDark,
          borderDashArray: [4, 3],
          borderWidth: 1.1,
        });
        const ch = data.scrambledLetters[i];
        const cw = fontBold.widthOfTextAtSize(ch, 22);
        page.drawText(ch, {
          x: bx + (tileSize - cw) / 2,
          y: toY(cutTop + tileSize / 2 + 8),
          size: 22,
          font: fontBold,
          color: PDF_PALETTE.inkDark,
        });
      }
    } else {
      page.drawText('4. USE IT IN A SENTENCE', {
        x: marginX,
        y: toY(sec4Top + 10),
        size: 9.5,
        font: fontBold,
        color: PDF_PALETTE.teal,
      });
      drawHandwritingGuideLinesPdf(page, pageH, {
        x: marginX,
        y: sec4Top + 26,
        width: contentW,
        height: 52,
      });
    }
  }

  return doc.save();
}
