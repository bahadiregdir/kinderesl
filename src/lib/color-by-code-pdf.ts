import {
  PDFDocument,
  StandardFonts,
  rgb,
  pushGraphicsState,
  popGraphicsState,
  setLineWidth,
  setStrokingColor,
  setFillingColor,
  moveTo,
  lineTo,
  closePath,
  fillAndStroke,
  stroke,
  type PDFPage,
} from 'pdf-lib';
import {
  drawStandardSheetChromePdf,
  getSheetSize,
  toWinAnsiSafe,
  type PaperSizeOption,
} from '@/lib/pdf-stroke-utils';

export type ColorCodeMode = 'numbers' | 'sight-words' | 'letters';

export interface ColorSlot {
  colorName: string;
  hex: string;
  rgbTuple: [number, number, number];
}

export interface VectorRegion {
  kind: 'polygon' | 'circle';
  points?: [number, number][]; // 0..100 (x, y top-down)
  cx?: number;
  cy?: number;
  r?: number;
  labelX: number;
  labelY: number;
  slotIndex: number; // 0..4
}

export interface ColorByCodeTemplate {
  id: string;
  name: string;
  season: 'Christmas' | 'Winter' | 'Year-Round';
  slots: ColorSlot[];
  regions: VectorRegion[];
}

const PALETTE = {
  red: { colorName: 'Red', hex: '#DC2626', rgbTuple: [0.86, 0.15, 0.15] as [number, number, number] },
  green: { colorName: 'Green', hex: '#16A34A', rgbTuple: [0.09, 0.64, 0.29] as [number, number, number] },
  yellow: { colorName: 'Yellow', hex: '#FACC15', rgbTuple: [0.98, 0.8, 0.08] as [number, number, number] },
  blue: { colorName: 'Blue', hex: '#2563EB', rgbTuple: [0.15, 0.39, 0.92] as [number, number, number] },
  brown: { colorName: 'Brown', hex: '#92400E', rgbTuple: [0.57, 0.25, 0.05] as [number, number, number] },
  orange: { colorName: 'Orange', hex: '#F97316', rgbTuple: [0.98, 0.45, 0.09] as [number, number, number] },
  purple: { colorName: 'Purple', hex: '#9333EA', rgbTuple: [0.58, 0.2, 0.92] as [number, number, number] },
  sky: { colorName: 'Light Blue', hex: '#38BDF8', rgbTuple: [0.22, 0.74, 0.97] as [number, number, number] },
};

export const COLOR_BY_CODE_TEMPLATES: ColorByCodeTemplate[] = [
  {
    id: 'christmas-tree',
    name: 'Christmas Tree',
    season: 'Christmas',
    slots: [PALETTE.green, PALETTE.yellow, PALETTE.red, PALETTE.brown, PALETTE.sky],
    regions: [
      // Sky background frame
      {
        kind: 'polygon',
        points: [
          [4, 4],
          [96, 4],
          [96, 96],
          [4, 96],
        ],
        labelX: 16,
        labelY: 16,
        slotIndex: 4,
      },
      // Tree Top Tier
      {
        kind: 'polygon',
        points: [
          [50, 16],
          [32, 39],
          [68, 39],
        ],
        labelX: 50,
        labelY: 31,
        slotIndex: 0,
      },
      // Tree Middle Tier
      {
        kind: 'polygon',
        points: [
          [38, 39],
          [62, 39],
          [75, 59],
          [25, 59],
        ],
        labelX: 50,
        labelY: 50,
        slotIndex: 0,
      },
      // Tree Bottom Tier
      {
        kind: 'polygon',
        points: [
          [30, 59],
          [70, 59],
          [84, 79],
          [16, 79],
        ],
        labelX: 50,
        labelY: 70,
        slotIndex: 0,
      },
      // Trunk
      {
        kind: 'polygon',
        points: [
          [43, 79],
          [57, 79],
          [57, 94],
          [43, 94],
        ],
        labelX: 50,
        labelY: 87,
        slotIndex: 3,
      },
      // Top Star (diamond/circle)
      {
        kind: 'circle',
        cx: 50,
        cy: 12,
        r: 6.5,
        labelX: 50,
        labelY: 12,
        slotIndex: 1,
      },
      // Ornaments
      { kind: 'circle', cx: 42, cy: 48, r: 4.8, labelX: 42, labelY: 48, slotIndex: 2 },
      { kind: 'circle', cx: 59, cy: 50, r: 4.8, labelX: 59, labelY: 50, slotIndex: 1 },
      { kind: 'circle', cx: 34, cy: 70, r: 5, labelX: 34, labelY: 70, slotIndex: 2 },
      { kind: 'circle', cx: 66, cy: 70, r: 5, labelX: 66, labelY: 70, slotIndex: 2 },
      // Gift under tree left & right
      {
        kind: 'polygon',
        points: [
          [14, 83],
          [32, 83],
          [32, 94],
          [14, 94],
        ],
        labelX: 23,
        labelY: 89,
        slotIndex: 2,
      },
      {
        kind: 'polygon',
        points: [
          [68, 83],
          [86, 83],
          [86, 94],
          [68, 94],
        ],
        labelX: 77,
        labelY: 89,
        slotIndex: 1,
      },
    ],
  },
  {
    id: 'gift-box',
    name: 'Holiday Gift Box',
    season: 'Christmas',
    slots: [PALETTE.red, PALETTE.yellow, PALETTE.green, PALETTE.blue, PALETTE.sky],
    regions: [
      // Background
      {
        kind: 'polygon',
        points: [
          [4, 4],
          [96, 4],
          [96, 96],
          [4, 96],
        ],
        labelX: 16,
        labelY: 16,
        slotIndex: 4,
      },
      // Bow Left
      { kind: 'circle', cx: 39, cy: 20, r: 9.5, labelX: 39, labelY: 20, slotIndex: 1 },
      // Bow Right
      { kind: 'circle', cx: 61, cy: 20, r: 9.5, labelX: 61, labelY: 20, slotIndex: 1 },
      // Bow Center
      { kind: 'circle', cx: 50, cy: 23, r: 5.5, labelX: 50, labelY: 23, slotIndex: 2 },
      // Lid Left
      {
        kind: 'polygon',
        points: [
          [16, 28],
          [44, 28],
          [44, 42],
          [16, 42],
        ],
        labelX: 30,
        labelY: 35,
        slotIndex: 0,
      },
      // Lid Ribbon Center
      {
        kind: 'polygon',
        points: [
          [44, 28],
          [56, 28],
          [56, 42],
          [44, 42],
        ],
        labelX: 50,
        labelY: 35,
        slotIndex: 1,
      },
      // Lid Right
      {
        kind: 'polygon',
        points: [
          [56, 28],
          [84, 28],
          [84, 42],
          [56, 42],
        ],
        labelX: 70,
        labelY: 35,
        slotIndex: 0,
      },
      // Box Top-Left
      {
        kind: 'polygon',
        points: [
          [20, 42],
          [44, 42],
          [44, 62],
          [20, 62],
        ],
        labelX: 32,
        labelY: 52,
        slotIndex: 2,
      },
      // Box Top-Right
      {
        kind: 'polygon',
        points: [
          [56, 42],
          [80, 42],
          [80, 62],
          [56, 62],
        ],
        labelX: 68,
        labelY: 52,
        slotIndex: 3,
      },
      // Box Bottom-Left
      {
        kind: 'polygon',
        points: [
          [20, 72],
          [44, 72],
          [44, 90],
          [20, 90],
        ],
        labelX: 32,
        labelY: 81,
        slotIndex: 3,
      },
      // Box Bottom-Right
      {
        kind: 'polygon',
        points: [
          [56, 72],
          [80, 72],
          [80, 90],
          [56, 90],
        ],
        labelX: 68,
        labelY: 81,
        slotIndex: 2,
      },
      // Vertical Ribbon
      {
        kind: 'polygon',
        points: [
          [44, 42],
          [56, 42],
          [56, 90],
          [44, 90],
        ],
        labelX: 50,
        labelY: 52,
        slotIndex: 1,
      },
      // Horizontal Ribbon Left
      {
        kind: 'polygon',
        points: [
          [20, 62],
          [44, 62],
          [44, 72],
          [20, 72],
        ],
        labelX: 32,
        labelY: 67,
        slotIndex: 1,
      },
      // Horizontal Ribbon Right
      {
        kind: 'polygon',
        points: [
          [56, 62],
          [80, 62],
          [80, 72],
          [56, 72],
        ],
        labelX: 68,
        labelY: 67,
        slotIndex: 1,
      },
    ],
  },
  {
    id: 'snowman',
    name: 'Friendly Snowman',
    season: 'Winter',
    slots: [PALETTE.sky, PALETTE.red, PALETTE.orange, PALETTE.green, PALETTE.brown],
    regions: [
      // Sky
      {
        kind: 'polygon',
        points: [
          [4, 4],
          [96, 4],
          [96, 82],
          [4, 82],
        ],
        labelX: 18,
        labelY: 18,
        slotIndex: 0,
      },
      // Snow ground
      {
        kind: 'polygon',
        points: [
          [4, 82],
          [96, 82],
          [96, 96],
          [4, 96],
        ],
        labelX: 18,
        labelY: 90,
        slotIndex: 3,
      },
      // Bottom snowball
      { kind: 'circle', cx: 50, cy: 73, r: 17, labelX: 50, labelY: 75, slotIndex: 0 },
      // Middle snowball
      { kind: 'circle', cx: 50, cy: 49, r: 13, labelX: 50, labelY: 51, slotIndex: 0 },
      // Head
      { kind: 'circle', cx: 50, cy: 30, r: 10.5, labelX: 50, labelY: 29, slotIndex: 0 },
      // Hat crown
      {
        kind: 'polygon',
        points: [
          [40, 8],
          [60, 8],
          [60, 19],
          [40, 19],
        ],
        labelX: 50,
        labelY: 14,
        slotIndex: 4,
      },
      // Hat band
      {
        kind: 'polygon',
        points: [
          [34, 19],
          [66, 19],
          [66, 23],
          [34, 23],
        ],
        labelX: 50,
        labelY: 21,
        slotIndex: 1,
      },
      // Scarf
      {
        kind: 'polygon',
        points: [
          [38, 38],
          [62, 38],
          [62, 44],
          [38, 44],
        ],
        labelX: 50,
        labelY: 41,
        slotIndex: 1,
      },
      // Scarf tail
      {
        kind: 'polygon',
        points: [
          [56, 44],
          [65, 44],
          [68, 57],
          [58, 57],
        ],
        labelX: 62,
        labelY: 51,
        slotIndex: 1,
      },
      // Carrot nose
      {
        kind: 'polygon',
        points: [
          [50, 29],
          [63, 32],
          [50, 34],
        ],
        labelX: 55,
        labelY: 32,
        slotIndex: 2,
      },
    ],
  },
  {
    id: 'rainbow',
    name: 'Rainbow & Sun',
    season: 'Year-Round',
    slots: [PALETTE.red, PALETTE.orange, PALETTE.yellow, PALETTE.green, PALETTE.sky],
    regions: [
      {
        kind: 'polygon',
        points: [
          [4, 4],
          [96, 4],
          [96, 96],
          [4, 96],
        ],
        labelX: 16,
        labelY: 86,
        slotIndex: 4,
      },
      // Sun
      { kind: 'circle', cx: 82, cy: 18, r: 10, labelX: 82, labelY: 18, slotIndex: 2 },
      // Rainbow Bands (polygons forming clean arcs)
      {
        kind: 'polygon',
        points: [
          [14, 72],
          [24, 42],
          [50, 30],
          [76, 42],
          [86, 72],
          [75, 72],
          [67, 50],
          [50, 41],
          [33, 50],
          [25, 72],
        ],
        labelX: 50,
        labelY: 35,
        slotIndex: 0,
      },
      {
        kind: 'polygon',
        points: [
          [25, 72],
          [33, 50],
          [50, 41],
          [67, 50],
          [75, 72],
          [65, 72],
          [59, 57],
          [50, 51],
          [41, 57],
          [35, 72],
        ],
        labelX: 50,
        labelY: 46,
        slotIndex: 1,
      },
      {
        kind: 'polygon',
        points: [
          [35, 72],
          [41, 57],
          [50, 51],
          [59, 57],
          [65, 72],
          [56, 72],
          [53, 64],
          [50, 61],
          [47, 64],
          [44, 72],
        ],
        labelX: 50,
        labelY: 57,
        slotIndex: 2,
      },
      // Clouds
      { kind: 'circle', cx: 22, cy: 74, r: 10, labelX: 22, labelY: 74, slotIndex: 3 },
      { kind: 'circle', cx: 78, cy: 74, r: 10, labelX: 78, labelY: 74, slotIndex: 3 },
    ],
  },
  {
    id: 'rocket',
    name: 'Space Rocket',
    season: 'Year-Round',
    slots: [PALETTE.red, PALETTE.blue, PALETTE.yellow, PALETTE.orange, PALETTE.purple],
    regions: [
      {
        kind: 'polygon',
        points: [
          [4, 4],
          [96, 4],
          [96, 96],
          [4, 96],
        ],
        labelX: 16,
        labelY: 16,
        slotIndex: 4,
      },
      // Nose Cone
      {
        kind: 'polygon',
        points: [
          [50, 12],
          [36, 34],
          [64, 34],
        ],
        labelX: 50,
        labelY: 26,
        slotIndex: 0,
      },
      // Rocket Body
      {
        kind: 'polygon',
        points: [
          [36, 34],
          [64, 34],
          [64, 72],
          [36, 72],
        ],
        labelX: 50,
        labelY: 61,
        slotIndex: 1,
      },
      // Window
      { kind: 'circle', cx: 50, cy: 46, r: 8, labelX: 50, labelY: 46, slotIndex: 2 },
      // Left Fin
      {
        kind: 'polygon',
        points: [
          [36, 56],
          [20, 74],
          [36, 72],
        ],
        labelX: 30,
        labelY: 67,
        slotIndex: 0,
      },
      // Right Fin
      {
        kind: 'polygon',
        points: [
          [64, 56],
          [80, 74],
          [64, 72],
        ],
        labelX: 70,
        labelY: 67,
        slotIndex: 0,
      },
      // Flame
      {
        kind: 'polygon',
        points: [
          [41, 72],
          [59, 72],
          [50, 92],
        ],
        labelX: 50,
        labelY: 80,
        slotIndex: 3,
      },
      // Stars
      { kind: 'circle', cx: 22, cy: 30, r: 5.5, labelX: 22, labelY: 30, slotIndex: 2 },
      { kind: 'circle', cx: 78, cy: 26, r: 5.5, labelX: 78, labelY: 26, slotIndex: 2 },
    ],
  },
];

export interface ColorByCodeConfig {
  templateId: string;
  mode: ColorCodeMode;
  codes: string[]; // 5 codes matching template.slots
  paperSize: PaperSizeOption;
  showColorDotsInKey: boolean;
}

export function getDefaultCodes(mode: ColorCodeMode): string[] {
  if (mode === 'numbers') return ['1', '2', '3', '4', '5'];
  if (mode === 'letters') return ['A', 'B', 'C', 'D', 'E'];
  return ['the', 'see', 'red', 'cat', 'go'];
}

function drawPolygonPdf(
  page: PDFPage,
  points: [number, number][],
  originX: number,
  originY: number,
  boxSize: number
) {
  if (points.length < 3) return;
  const toPdf = ([nx, ny]: [number, number]) => ({
    x: originX + (nx / 100) * boxSize,
    y: originY + ((100 - ny) / 100) * boxSize,
  });

  const p0 = toPdf(points[0]);
  page.pushOperators(
    pushGraphicsState(),
    setLineWidth(1.8),
    setStrokingColor(rgb(0.15, 0.18, 0.24)),
    setFillingColor(rgb(1, 1, 1)),
    moveTo(p0.x, p0.y)
  );
  for (let i = 1; i < points.length; i++) {
    const pt = toPdf(points[i]);
    page.pushOperators(lineTo(pt.x, pt.y));
  }
  page.pushOperators(closePath(), fillAndStroke(), popGraphicsState());
}

export async function generateColorByCodePdf(config: ColorByCodeConfig): Promise<Uint8Array> {
  const template =
    COLOR_BY_CODE_TEMPLATES.find((t) => t.id === config.templateId) ||
    COLOR_BY_CODE_TEMPLATES[0];

  const pdfDoc = await PDFDocument.create();
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const { width, height } = getSheetSize(config.paperSize, 'portrait');
  const page = pdfDoc.addPage([width, height]);

  const modeTitle =
    config.mode === 'numbers'
      ? 'Color by Number'
      : config.mode === 'letters'
      ? 'Color by Letter'
      : 'Color by Sight Word';

  drawStandardSheetChromePdf(page, {
    pageW: width,
    pageH: height,
    marginX: 42,
    topHeaderY: 36,
    bottomFooterY: height - 22,
    title: `${modeTitle}: ${template.name}`,
    subtitle: 'Match each code to the color key below and color neatly!',
    paperSize: config.paperSize,
    fontBold,
    fontRegular,
  });

  const codes = template.slots.map((_, i) =>
    toWinAnsiSafe((config.codes[i] || getDefaultCodes(config.mode)[i]).trim() || String(i + 1))
  );

  // Color Key Strip at top
  const keyY = height - 156;
  const keyX = 42;
  const keyW = width - 84;
  const colW = keyW / template.slots.length;

  page.drawRectangle({
    x: keyX,
    y: keyY,
    width: keyW,
    height: 44,
    borderColor: rgb(0.8, 0.85, 0.85),
    borderWidth: 1,
    color: rgb(0.97, 0.99, 0.99),
  });

  template.slots.forEach((slot, idx) => {
    const cx = keyX + idx * colW + 16;
    const cy = keyY + 22;
    if (config.showColorDotsInKey) {
      page.drawCircle({
        x: cx,
        y: cy,
        size: 9,
        color: rgb(slot.rgbTuple[0], slot.rgbTuple[1], slot.rgbTuple[2]),
        borderColor: rgb(0.2, 0.2, 0.25),
        borderWidth: 1,
      });
    }
    const label = `${codes[idx]} = ${slot.colorName}`;
    page.drawText(label, {
      x: cx + (config.showColorDotsInKey ? 14 : -4),
      y: cy - 3.5,
      size: 9.5,
      font: fontBold,
      color: rgb(0.12, 0.16, 0.22),
    });
  });

  // Main Drawing Canvas
  const boxSize = Math.min(width - 96, height - 245);
  const originX = (width - boxSize) / 2;
  const originY = 58 + (height - 235 - boxSize) / 2;

  for (const region of template.regions) {
    if (region.kind === 'polygon' && region.points) {
      drawPolygonPdf(page, region.points, originX, originY, boxSize);
    } else if (region.kind === 'circle' && region.cx !== undefined && region.cy !== undefined && region.r !== undefined) {
      const pdfCx = originX + (region.cx / 100) * boxSize;
      const pdfCy = originY + ((100 - region.cy) / 100) * boxSize;
      const pdfR = (region.r / 100) * boxSize;
      page.drawCircle({
        x: pdfCx,
        y: pdfCy,
        size: pdfR,
        color: rgb(1, 1, 1),
        borderColor: rgb(0.15, 0.18, 0.24),
        borderWidth: 1.8,
      });
    }

    // Draw code label inside region
    const codeText = codes[region.slotIndex] || '1';
    const fontSize = codeText.length > 3 ? 9 : 11.5;
    const tw = fontBold.widthOfTextAtSize(codeText, fontSize);
    const lx = originX + (region.labelX / 100) * boxSize - tw / 2;
    const ly = originY + ((100 - region.labelY) / 100) * boxSize - fontSize * 0.35;

    page.drawText(codeText, {
      x: lx,
      y: ly,
      size: fontSize,
      font: fontBold,
      color: rgb(0.22, 0.26, 0.32),
    });
  }

  return pdfDoc.save();
}
