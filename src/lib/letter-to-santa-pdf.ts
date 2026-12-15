import { PDFDocument, StandardFonts, rgb, type PDFImage, type PDFPage } from 'pdf-lib';
import {
  fetchClipartBytesCached,
  getClipart,
  type ClipartColorMode,
} from '@/lib/clipart';
import { layoutNameStrokes } from '@/lib/tracing-strokes';
import {
  PDF_PALETTE,
  drawHandwritingGuideLinesPdf,
  drawStartDotPdf,
  drawStrokeCommandsPdf,
  getSheetSize,
  toWinAnsiSafe,
  type PaperSizeOption,
} from '@/lib/pdf-stroke-utils';

export type SantaLetterTemplate = 'picture-wishlist' | 'guided-letter';

export interface SantaWishOption {
  id: string;
  label: string;
  clipartId: string;
}

export const SANTA_WISH_OPTIONS: SantaWishOption[] = [
  { id: 'book', label: 'A New Book', clipartId: 'book' },
  { id: 'blocks', label: 'Building Blocks', clipartId: 'blocks' },
  { id: 'doll', label: 'A Doll', clipartId: 'doll' },
  { id: 'robot', label: 'A Robot', clipartId: 'robot' },
  { id: 'drum', label: 'A Toy Drum', clipartId: 'drum' },
  { id: 'crayon', label: 'Art & Crayons', clipartId: 'crayon' },
  { id: 'sled', label: 'A Snow Sled', clipartId: 'sled' },
  { id: 'gift', label: 'A Surprise Gift', clipartId: 'gift' },
];

export interface LetterToSantaConfig {
  template: SantaLetterTemplate;
  studentNames: string[];
  ageText: string;
  selectedWishIds: string[];
  colorMode: ClipartColorMode;
  paperSize: PaperSizeOption;
  includeTracingName: boolean;
}

export function normalizeSantaNames(raw: string): string[] {
  const parts = raw
    .split(/[\n,]+/)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, 30);
  return parts.length > 0 ? parts : [''];
}

async function embedClipart(
  pdfDoc: PDFDocument,
  clipartId: string,
  colorMode: ClipartColorMode
): Promise<PDFImage | null> {
  const item = getClipart(clipartId);
  if (!item) return null;
  try {
    const bytes = await fetchClipartBytesCached(item, colorMode);
    if (!bytes) return null;
    return await pdfDoc.embedPng(bytes);
  } catch {
    return null;
  }
}

function drawCheckbox(page: PDFPage, x: number, y: number, size: number, borderColor: ReturnType<typeof rgb>) {
  page.drawRectangle({
    x,
    y,
    width: size,
    height: size,
    borderColor,
    borderWidth: 1.3,
    color: rgb(1, 1, 1),
  });
}

export async function generateLetterToSantaPdf(config: LetterToSantaConfig): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const { width, height } = getSheetSize(config.paperSize, 'portrait');
  const isBw = config.colorMode === 'bw';

  const redAccent = isBw ? rgb(0.18, 0.18, 0.18) : rgb(0.76, 0.17, 0.19);
  const pineAccent = isBw ? rgb(0.25, 0.25, 0.25) : rgb(0.18, 0.42, 0.42);
  const goldAccent = isBw ? rgb(0.45, 0.45, 0.45) : rgb(0.89, 0.67, 0.22);
  const textDark = rgb(0.12, 0.15, 0.2);
  const textMuted = rgb(0.42, 0.46, 0.52);
  const softFill = isBw ? rgb(0.98, 0.98, 0.98) : rgb(0.98, 0.97, 0.94);

  const [treeImg, giftImg, starImg, candyImg] = await Promise.all([
    embedClipart(pdfDoc, 'christmas-tree', config.colorMode),
    embedClipart(pdfDoc, 'gift', config.colorMode),
    embedClipart(pdfDoc, 'star', config.colorMode),
    embedClipart(pdfDoc, 'candy-cane', config.colorMode),
  ]);

  const activeWishes = SANTA_WISH_OPTIONS.filter((w) => config.selectedWishIds.includes(w.id)).slice(0, 6);
  const wishesToUse = activeWishes.length > 0 ? activeWishes : SANTA_WISH_OPTIONS.slice(0, 6);
  const wishImages = await Promise.all(
    wishesToUse.map((w) => embedClipart(pdfDoc, w.clipartId, config.colorMode))
  );

  const names = config.studentNames.length > 0 ? config.studentNames : [''];

  for (const rawName of names) {
    const page = pdfDoc.addPage([width, height]);
    const margin = 34;
    const innerW = width - margin * 2;

    // Outer decorative card border
    page.drawRectangle({
      x: margin,
      y: margin,
      width: innerW,
      height: height - margin * 2,
      borderColor: redAccent,
      borderWidth: 2.5,
      color: rgb(1, 1, 1),
    });

    page.drawRectangle({
      x: margin + 6,
      y: margin + 6,
      width: innerW - 12,
      height: height - (margin + 6) * 2,
      borderColor: pineAccent,
      borderWidth: 1,
    });

    // Corner holiday icons
    if (treeImg) {
      page.drawImage(treeImg, { x: margin + 16, y: height - margin - 66, width: 46, height: 46 });
    }
    if (giftImg) {
      page.drawImage(giftImg, { x: width - margin - 62, y: height - margin - 66, width: 46, height: 46 });
    }
    if (starImg) {
      page.drawImage(starImg, { x: margin + 16, y: margin + 18, width: 32, height: 32 });
    }
    if (candyImg) {
      page.drawImage(candyImg, { x: width - margin - 48, y: margin + 18, width: 32, height: 32 });
    }

    // Header
    const title = 'Dear Santa Claus,';
    const titleW = fontBold.widthOfTextAtSize(title, 26);
    page.drawText(title, {
      x: (width - titleW) / 2,
      y: height - margin - 46,
      size: 26,
      font: fontBold,
      color: redAccent,
    });

    const subtitle = 'North Pole Express · Preschool & Kindergarten Wish Letter';
    const subW = fontRegular.widthOfTextAtSize(subtitle, 10);
    page.drawText(subtitle, {
      x: (width - subW) / 2,
      y: height - margin - 64,
      size: 10,
      font: fontRegular,
      color: pineAccent,
    });

    let cursorY = height - margin - 94;
    const contentX = margin + 24;
    const contentW = innerW - 48;

    // Name tracing / writing line
    page.drawText('My name is:', {
      x: contentX,
      y: cursorY,
      size: 13,
      font: fontBold,
      color: textDark,
    });

    const lineX = contentX + 86;
    const lineW = contentW - 86;
    const guideHeight = 32;
    const guideTopY = height - (cursorY + 20);

    drawHandwritingGuideLinesPdf(page, height, {
      x: lineX,
      y: guideTopY,
      width: lineW,
      height: guideHeight,
    });

    const cleanName = toWinAnsiSafe(rawName.trim());
    if (cleanName && config.includeTracingName) {
      const laid = layoutNameStrokes(cleanName, {
        boxX: lineX + 8,
        boxY: guideTopY,
        boxWidth: lineW - 16,
        rowHeight: guideHeight,
      });
      for (const strokePath of laid.strokes) {
        drawStrokeCommandsPdf(page, height, strokePath.commands, {
          lineWidth: 1.5,
          color: PDF_PALETTE.traceDark,
          dashed: true,
        });
        if (strokePath.startDot) {
          drawStartDotPdf(page, height, strokePath.startDot[0], strokePath.startDot[1], 2.2);
        }
      }
    }

    cursorY -= 44;

    // Age + Nice meter row
    const ageLabel = config.ageText.trim()
      ? `I am ${toWinAnsiSafe(config.ageText.trim())} years old.   This year I have been:`
      : 'I am _____ years old.   This year I have been:';
    page.drawText(ageLabel, {
      x: contentX,
      y: cursorY,
      size: 11.5,
      font: fontBold,
      color: textDark,
    });

    cursorY -= 24;
    const moods = ['Super Helpful', 'Kind to Friends', 'Trying My Best'];
    let moodX = contentX;
    for (const mood of moods) {
      drawCheckbox(page, moodX, cursorY - 2, 13, pineAccent);
      page.drawText(mood, {
        x: moodX + 19,
        y: cursorY + 1,
        size: 10.5,
        font: fontRegular,
        color: textDark,
      });
      moodX += 155;
    }

    cursorY -= 28;

    if (config.template === 'picture-wishlist') {
      // Picture Wish List section
      page.drawText('Check or color up to 3 wishes from my list:', {
        x: contentX,
        y: cursorY,
        size: 12,
        font: fontBold,
        color: pineAccent,
      });
      cursorY -= 14;

      const cols = 3;
      const gap = 10;
      const cardW = (contentW - gap * (cols - 1)) / cols;
      const cardH = 84;

      for (let i = 0; i < wishesToUse.length; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = contentX + col * (cardW + gap);
        const cy = cursorY - (row + 1) * cardH - row * gap;

        page.drawRectangle({
          x: cx,
          y: cy,
          width: cardW,
          height: cardH,
          borderColor: goldAccent,
          borderWidth: 1.2,
          color: softFill,
        });

        drawCheckbox(page, cx + 8, cy + cardH - 20, 12, pineAccent);

        const img = wishImages[i];
        if (img) {
          page.drawImage(img, {
            x: cx + (cardW - 44) / 2,
            y: cy + 22,
            width: 44,
            height: 44,
          });
        }

        const label = toWinAnsiSafe(wishesToUse[i].label);
        const lw = fontBold.widthOfTextAtSize(label, 9.5);
        page.drawText(label, {
          x: cx + (cardW - lw) / 2,
          y: cy + 7,
          size: 9.5,
          font: fontBold,
          color: textDark,
        });
      }

      const rowsUsed = Math.ceil(wishesToUse.length / cols);
      cursorY = cursorY - rowsUsed * (cardH + gap) - 16;

      // Draw your wish box
      page.drawText('Draw one special wish or a picture for Santa:', {
        x: contentX,
        y: cursorY,
        size: 12,
        font: fontBold,
        color: pineAccent,
      });

      const boxTop = cursorY - 10;
      const boxBottom = margin + 62;
      const boxH = Math.max(110, boxTop - boxBottom);
      page.drawRectangle({
        x: contentX,
        y: boxTop - boxH,
        width: contentW,
        height: boxH,
        borderColor: pineAccent,
        borderWidth: 1.4,
        borderDashArray: [5, 4],
        color: rgb(1, 1, 1),
      });
    } else {
      // Guided Kindergarten Letter
      page.drawText('One thing I am proud of this year:', {
        x: contentX,
        y: cursorY,
        size: 12,
        font: fontBold,
        color: pineAccent,
      });
      cursorY -= 36;
      drawHandwritingGuideLinesPdf(page, height, {
        x: contentX,
        y: height - (cursorY + 28),
        width: contentW,
        height: 28,
      });

      cursorY -= 26;
      page.drawText('My 3 Christmas wishes:', {
        x: contentX,
        y: cursorY,
        size: 12,
        font: fontBold,
        color: pineAccent,
      });

      for (let r = 1; r <= 3; r++) {
        cursorY -= 38;
        page.drawText(`${r}.`, {
          x: contentX,
          y: cursorY + 8,
          size: 12,
          font: fontBold,
          color: redAccent,
        });
        drawHandwritingGuideLinesPdf(page, height, {
          x: contentX + 20,
          y: height - (cursorY + 28),
          width: contentW - 20,
          height: 28,
        });
      }

      cursorY -= 28;
      page.drawText('A picture for Santa & his reindeer:', {
        x: contentX,
        y: cursorY,
        size: 12,
        font: fontBold,
        color: pineAccent,
      });

      const boxTop = cursorY - 10;
      const boxBottom = margin + 62;
      const boxH = Math.max(95, boxTop - boxBottom);
      page.drawRectangle({
        x: contentX,
        y: boxTop - boxH,
        width: contentW,
        height: boxH,
        borderColor: pineAccent,
        borderWidth: 1.4,
        borderDashArray: [5, 4],
        color: rgb(1, 1, 1),
      });
    }

    // Footer sign-off
    const signOff = 'Thank you, Santa!   Love, ____________________';
    const sw = fontBold.widthOfTextAtSize(signOff, 11);
    page.drawText(signOff, {
      x: (width - sw) / 2,
      y: margin + 28,
      size: 11,
      font: fontBold,
      color: redAccent,
    });

    const footerBrand = 'KinderESL.com · Free Printable Preschool & Kindergarten ESL Resource';
    const fw = fontRegular.widthOfTextAtSize(footerBrand, 8);
    page.drawText(footerBrand, {
      x: (width - fw) / 2,
      y: margin + 12,
      size: 8,
      font: fontRegular,
      color: textMuted,
    });
  }

  return pdfDoc.save();
}
