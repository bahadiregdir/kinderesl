import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  fetchClipartBytesCached,
  formatClipartLabel,
  getClipart,
  type ClipartColorMode,
} from '@/lib/clipart';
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
import { layoutNameStrokes, type StrokeCmd } from '@/lib/tracing-strokes';

export type DotMarkerStyle = 'dauber' | 'qtip';

export interface DotMarkerConfig {
  tokens: string[];
  dotStyle: DotMarkerStyle;
  paperSize: PaperSizeOption;
  colorMode: ClipartColorMode;
  clipartId?: string;
  includeBottomTrace: boolean;
}

export interface DotPoint {
  x: number;
  y: number;
}

function sampleCubicBezier(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
  steps = 16
): DotPoint[] {
  const pts: DotPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3;
    const y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
    pts.push({ x, y });
  }
  return pts;
}

/**
 * Samples evenly spaced dot-marker circle centers along vector stroke commands.
 */
export function sampleDotsFromStrokes(
  commands: StrokeCmd[],
  minSpacing: number
): DotPoint[] {
  const raw: DotPoint[] = [];
  let cx = 0;
  let cy = 0;

  for (const cmd of commands) {
    if (cmd.type === 'M') {
      cx = cmd.x;
      cy = cmd.y;
      raw.push({ x: cx, y: cy });
    } else if (cmd.type === 'L') {
      const dist = Math.hypot(cmd.x - cx, cmd.y - cy);
      const steps = Math.max(2, Math.ceil(dist / 4));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        raw.push({ x: cx + (cmd.x - cx) * t, y: cy + (cmd.y - cy) * t });
      }
      cx = cmd.x;
      cy = cmd.y;
    } else {
      const pts = sampleCubicBezier(cx, cy, cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x, cmd.y, 20);
      raw.push(...pts);
      cx = cmd.x;
      cy = cmd.y;
    }
  }

  const placed: DotPoint[] = [];
  const minDistSq = minSpacing * minSpacing;
  for (const p of raw) {
    let ok = true;
    for (const q of placed) {
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      if (dx * dx + dy * dy < minDistSq) {
        ok = false;
        break;
      }
    }
    if (ok) placed.push(p);
  }
  return placed;
}

export function buildDotMarkerLayout(
  token: string,
  box: { x: number; y: number; width: number; height: number },
  dotRadius: number
): DotPoint[] {
  const res = layoutNameStrokes(token, {
    boxX: box.x,
    boxY: box.y,
    boxWidth: box.width,
    rowHeight: box.height,
    align: 'center',
  });
  const dots: DotPoint[] = [];
  const spacing = dotRadius * 2.35;
  const minDistSq = (dotRadius * 2.05) ** 2;

  for (const sp of res.strokes) {
    const candidates = sampleDotsFromStrokes(sp.commands, spacing);
    for (const c of candidates) {
      if (dots.every((d) => (d.x - c.x) ** 2 + (d.y - c.y) ** 2 >= minDistSq)) {
        dots.push(c);
      }
    }
  }
  return dots;
}

export function normalizeDotTokens(raw: string): string[] {
  const items = raw
    .split(/[\n,;]+/)
    .map((t) => toWinAnsiSafe(t).trim())
    .filter((t) => t.length >= 1 && t.length <= 6);
  const unique = Array.from(new Set(items));
  return (unique.length > 0 ? unique : ['Aa']).slice(0, 10);
}

export async function generateDotMarkerPdf(config: DotMarkerConfig): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

  const { width: pageW, height: pageH } = getSheetSize(config.paperSize, 'portrait');
  const toY = (yTop: number) => pageH - yTop;
  const marginX = 36;
  const contentW = pageW - marginX * 2;
  const dotRadius = config.dotStyle === 'dauber' ? 14 : 9.5;

  const clipartItem = config.clipartId ? getClipart(config.clipartId) : undefined;
  let embeddedClipart = null;
  if (clipartItem) {
    const bytes = await fetchClipartBytesCached(clipartItem, config.colorMode);
    if (bytes) {
      try {
        embeddedClipart = await doc.embedPng(bytes);
      } catch {
        embeddedClipart = null;
      }
    }
  }

  const tokens = config.tokens.slice(0, 10);
  for (const token of tokens) {
    const page = doc.addPage([pageW, pageH]);
    drawStandardSheetChromePdf(page, {
      pageW,
      pageH,
      marginX,
      topHeaderY: 36,
      bottomFooterY: pageH - 28,
      title: `Do-A-Dot Practice: ${token}`,
      subtitle:
        config.dotStyle === 'dauber'
          ? 'Dab each circle with a dot marker, bingo dauber, or sticker!'
          : 'Fill each circle with a Q-tip dot, crayon, or pom-pom!',
      paperSize: config.paperSize,
      fontBold,
      fontRegular,
    });

    // Optional picture badge in top-right of canvas
    const canvasTop = 94;
    const canvasH = config.includeBottomTrace ? pageH - 220 : pageH - 145;
    page.drawRectangle({
      x: marginX,
      y: toY(canvasTop + canvasH),
      width: contentW,
      height: canvasH,
      color: rgb(1, 1, 1),
      borderColor: PDF_PALETTE.tealBorder,
      borderWidth: 1.5,
    });

    if (embeddedClipart && clipartItem) {
      const boxW = 90;
      const boxH = 90;
      const bx = pageW - marginX - boxW - 14;
      const by = canvasTop + 14;
      page.drawRectangle({
        x: bx,
        y: toY(by + boxH),
        width: boxW,
        height: boxH,
        color: PDF_PALETTE.tealSoft,
        borderColor: PDF_PALETTE.tealBorder,
        borderWidth: 1,
      });
      const dims = embeddedClipart.scale(1);
      const scale = Math.min(58 / dims.width, 58 / dims.height);
      const dw = dims.width * scale;
      const dh = dims.height * scale;
      page.drawImage(embeddedClipart, {
        x: bx + (boxW - dw) / 2,
        y: toY(by + 8 + dh),
        width: dw,
        height: dh,
      });
      const lbl = toWinAnsiSafe(formatClipartLabel(clipartItem));
      const lw = fontBold.widthOfTextAtSize(lbl, 9);
      page.drawText(lbl, {
        x: bx + Math.max(4, (boxW - lw) / 2),
        y: toY(by + boxH - 8),
        size: 9,
        font: fontBold,
        color: PDF_PALETTE.inkDark,
      });
    }

    const dotBox = {
      x: marginX + 24,
      y: canvasTop + 36,
      width: embeddedClipart ? contentW - 130 : contentW - 48,
      height: canvasH - 72,
    };
    const dots = buildDotMarkerLayout(token, dotBox, dotRadius);

    for (const d of dots) {
      page.drawCircle({
        x: d.x,
        y: toY(d.y),
        size: dotRadius,
        color: rgb(1, 1, 1),
        borderColor: PDF_PALETTE.inkDark,
        borderWidth: 1.6,
      });
    }

    if (config.includeBottomTrace) {
      const traceY = canvasTop + canvasH + 18;
      const traceH = 56;
      drawHandwritingGuideLinesPdf(page, pageH, {
        x: marginX,
        y: traceY,
        width: contentW,
        height: traceH,
      });
      const repeatCount = token.length <= 2 ? 6 : 4;
      const layout = layoutRepeatedSlotStrokes(token, repeatCount, {
        boxX: marginX,
        boxY: traceY,
        boxWidth: contentW,
        rowHeight: traceH,
      });
      for (const sp of layout.strokes) {
        drawStrokeCommandsPdf(page, pageH, sp.commands, {
          lineWidth: 1.9,
          color: PDF_PALETTE.traceDark,
          dashed: true,
        });
      }
    }
  }

  return doc.save();
}
