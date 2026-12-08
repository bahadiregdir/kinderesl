import { PDFDocument, StandardFonts, rgb, type PDFImage, type PDFPage } from 'pdf-lib';
import {
  fetchClipartBytesCached,
  formatClipartLabel,
  getClipart,
  getClipartByThemeOrTag,
  type ClipartColorMode,
} from '@/lib/clipart';
import {
  PDF_PALETTE,
  drawStandardSheetChromePdf,
  getSheetSize,
  toWinAnsiSafe,
  type PaperSizeOption,
} from '@/lib/pdf-stroke-utils';
import { stampAudioQrOnFirstPage } from '@/lib/qr-pdf';

export interface RollGraphPreset {
  id: string;
  label: string;
  title: string;
  clipartIds: string[];
}

export interface RollGraphConfig {
  title: string;
  clipartIds: string[];
  rows: 6 | 8 | 10;
  paperSize: PaperSizeOption;
  colorMode: ClipartColorMode;
  showWordLabels: boolean;
  showSummaryPrompt: boolean;
  includeAudioQr?: boolean;
}

function idsFromTheme(key: string, limit = 6): string[] {
  return getClipartByThemeOrTag(key)
    .slice(0, limit)
    .map((i) => i.id);
}

export const ROLL_GRAPH_PRESETS: RollGraphPreset[] = [
  {
    id: 'farm',
    label: 'Farm Animals (6)',
    title: 'Farm Animals Roll & Graph',
    clipartIds: idsFromTheme('farm', 6),
  },
  {
    id: 'weather',
    label: 'Weather & Seasons (6)',
    title: 'Weather Roll & Graph',
    clipartIds: idsFromTheme('weather', 6),
  },
  {
    id: 'fruits',
    label: 'Fruits & Food (6)',
    title: 'Fruits & Snacks Roll & Graph',
    clipartIds: idsFromTheme('food', 6),
  },
  {
    id: 'classroom',
    label: 'Classroom Items (6)',
    title: 'Classroom Roll & Graph',
    clipartIds: idsFromTheme('classroom', 6),
  },
  {
    id: 'vehicles',
    label: 'Vehicles (6)',
    title: 'Vehicles Roll & Graph',
    clipartIds: idsFromTheme('vehicles', 6),
  },
  {
    id: 'shapes',
    label: 'Shapes (6)',
    title: 'Shapes Roll & Graph',
    clipartIds: idsFromTheme('shapes', 6),
  },
];

const DIE_PIPS: Record<number, Array<[number, number]>> = {
  1: [[0.5, 0.5]],
  2: [
    [0.28, 0.28],
    [0.72, 0.72],
  ],
  3: [
    [0.26, 0.26],
    [0.5, 0.5],
    [0.74, 0.74],
  ],
  4: [
    [0.28, 0.28],
    [0.72, 0.28],
    [0.28, 0.72],
    [0.72, 0.72],
  ],
  5: [
    [0.26, 0.26],
    [0.74, 0.26],
    [0.5, 0.5],
    [0.26, 0.74],
    [0.74, 0.74],
  ],
  6: [
    [0.28, 0.24],
    [0.72, 0.24],
    [0.28, 0.5],
    [0.72, 0.5],
    [0.28, 0.76],
    [0.72, 0.76],
  ],
};

function drawDieFacePdf(
  page: PDFPage,
  pageH: number,
  x: number,
  yTop: number,
  size: number,
  value: number
) {
  const toY = (y: number) => pageH - y;
  page.drawRectangle({
    x,
    y: toY(yTop + size),
    width: size,
    height: size,
    color: rgb(1, 1, 1),
    borderColor: PDF_PALETTE.inkDark,
    borderWidth: 1.2,
  });
  const pips = DIE_PIPS[value] ?? DIE_PIPS[1];
  const r = Math.max(1.6, size * 0.09);
  for (const [px, py] of pips) {
    page.drawCircle({
      x: x + px * size,
      y: toY(yTop + py * size),
      size: r,
      color: PDF_PALETTE.inkDark,
    });
  }
}

export async function generateRollGraphPdf(config: RollGraphConfig): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  const { width: pageW, height: pageH } = getSheetSize(config.paperSize, 'portrait');
  const toY = (yTop: number) => pageH - yTop;
  const page = doc.addPage([pageW, pageH]);

  const marginX = 34;
  const items = config.clipartIds
    .slice(0, 6)
    .map((id) => getClipart(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const safeItems =
    items.length >= 2
      ? items
      : ROLL_GRAPH_PRESETS[0].clipartIds
          .map((id) => getClipart(id))
          .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const colCount = safeItems.length;
  const rows = config.rows;

  drawStandardSheetChromePdf(page, {
    pageW,
    pageH,
    marginX,
    topHeaderY: 36,
    bottomFooterY: pageH - 28,
    title: config.title || 'Roll & Graph',
    subtitle: 'Roll a die, find the matching picture, and color one box up from the bottom!',
    paperSize: config.paperSize,
    fontBold,
    fontRegular,
  });

  // Load clipart images
  const embeddedImages: Array<PDFImage | null> = [];
  for (const item of safeItems) {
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
  }

  // Top legend strip (die 1..N + picture)
  const legendTop = 88;
  const legendH = 62;
  const contentW = pageW - marginX * 2;
  const gap = 8;
  const cardW = (contentW - gap * (colCount - 1)) / colCount;

  for (let c = 0; c < colCount; c++) {
    const x = marginX + c * (cardW + gap);
    page.drawRectangle({
      x,
      y: toY(legendTop + legendH),
      width: cardW,
      height: legendH,
      color: PDF_PALETTE.tealSoft,
      borderColor: PDF_PALETTE.tealBorder,
      borderWidth: 1,
    });

    const dieSize = 20;
    drawDieFacePdf(page, pageH, x + 7, legendTop + 7, dieSize, c + 1);

    const img = embeddedImages[c];
    const imgSize = 36;
    if (img) {
      const dims = img.scale(1);
      const scale = Math.min(imgSize / dims.width, imgSize / dims.height);
      const drawW = dims.width * scale;
      const drawH = dims.height * scale;
      page.drawImage(img, {
        x: x + cardW - drawW - (cardW > 85 ? 10 : 6),
        y: toY(legendTop + 8 + drawH),
        width: drawW,
        height: drawH,
      });
    }

    if (config.showWordLabels) {
      const label = toWinAnsiSafe(formatClipartLabel(safeItems[c]));
      const fontSize = label.length > 10 ? 7.5 : 8.5;
      const tw = fontBold.widthOfTextAtSize(label, fontSize);
      page.drawText(label, {
        x: x + Math.max(4, (cardW - tw) / 2),
        y: toY(legendTop + legendH - 6),
        size: fontSize,
        font: fontBold,
        color: PDF_PALETTE.inkDark,
      });
    }
  }

  // Graph Grid
  const summaryH = config.showSummaryPrompt ? 42 : 0;
  const gridTop = legendTop + legendH + 16;
  const bottomLimit = pageH - 48 - summaryH;
  const xAxisHeaderH = 54;
  const gridH = bottomLimit - gridTop - xAxisHeaderH;
  const yAxisW = 24;
  const graphX = marginX + yAxisW;
  const graphW = contentW - yAxisW;
  const cellW = graphW / colCount;
  const cellH = gridH / rows;

  // Draw grid cells
  for (let r = 0; r < rows; r++) {
    const rowNumber = rows - r;
    const cellY = gridTop + r * cellH;
    const numStr = String(rowNumber);
    const numW = fontBold.widthOfTextAtSize(numStr, 9);
    page.drawText(numStr, {
      x: marginX + (yAxisW - numW) / 2 - 2,
      y: toY(cellY + cellH / 2 + 3),
      size: 9,
      font: fontBold,
      color: PDF_PALETTE.inkMuted,
    });

    for (let c = 0; c < colCount; c++) {
      const cellX = graphX + c * cellW;
      page.drawRectangle({
        x: cellX,
        y: toY(cellY + cellH),
        width: cellW,
        height: cellH,
        color: rgb(1, 1, 1),
        borderColor: PDF_PALETTE.lineSolid,
        borderWidth: 0.9,
      });
    }
  }

  // X-axis base labels (die + picture below each column)
  const axisTop = gridTop + rows * cellH;
  for (let c = 0; c < colCount; c++) {
    const cellX = graphX + c * cellW;
    page.drawRectangle({
      x: cellX,
      y: toY(axisTop + xAxisHeaderH),
      width: cellW,
      height: xAxisHeaderH,
      color: rgb(0.98, 0.99, 0.99),
      borderColor: PDF_PALETTE.teal,
      borderWidth: 1,
    });

    const img = embeddedImages[c];
    if (img) {
      const dims = img.scale(1);
      const maxS = Math.min(30, cellW - 10);
      const scale = Math.min(maxS / dims.width, maxS / dims.height);
      const drawW = dims.width * scale;
      const drawH = dims.height * scale;
      page.drawImage(img, {
        x: cellX + (cellW - drawW) / 2,
        y: toY(axisTop + 5 + drawH),
        width: drawW,
        height: drawH,
      });
    }

    if (config.showWordLabels) {
      const label = toWinAnsiSafe(formatClipartLabel(safeItems[c]));
      const fSize = label.length > 9 ? 7.2 : 8;
      const lw = fontBold.widthOfTextAtSize(label, fSize);
      page.drawText(label, {
        x: cellX + Math.max(2, (cellW - lw) / 2),
        y: toY(axisTop + xAxisHeaderH - 6),
        size: fSize,
        font: fontBold,
        color: PDF_PALETTE.inkDark,
      });
    }
  }

  if (config.showSummaryPrompt) {
    const sumTop = axisTop + xAxisHeaderH + 12;
    page.drawRectangle({
      x: marginX,
      y: toY(sumTop + 30),
      width: contentW,
      height: 30,
      color: rgb(0.99, 0.98, 0.94),
      borderColor: rgb(0.95, 0.82, 0.52),
      borderWidth: 1,
    });
    page.drawText('Which picture got the MOST? _____________________    LEAST? _____________________', {
      x: marginX + 12,
      y: toY(sumTop + 19),
      size: 9.5,
      font: fontBold,
      color: PDF_PALETTE.inkDark,
    });
  }

  if (config.includeAudioQr) {
    await stampAudioQrOnFirstPage(doc, {
      wordIdsOrNames: safeItems.map((i) => i.id),
      title: config.title || 'Roll & Graph Vocabulary',
      fontBold,
    });
  }

  return doc.save();
}
