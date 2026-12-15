import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  fetchClipartBytesCached,
  getClipart,
  type ClipartColorMode,
} from '@/lib/clipart';
import {
  getSheetSize,
  toWinAnsiSafe,
  type PaperSizeOption,
} from '@/lib/pdf-stroke-utils';

export type HolidayCardLayout = 'cards-4' | 'tags-8';

export interface HolidayCardPreset {
  id: string;
  label: string;
  season: 'Holiday' | 'Year-Round';
  headline: string;
  subline: string;
  clipartId: string;
}

export const HOLIDAY_CARD_PRESETS: HolidayCardPreset[] = [
  {
    id: 'merry-christmas',
    label: 'Merry Christmas',
    season: 'Holiday',
    headline: 'Merry Christmas!',
    subline: 'Wishing you joy, warmth, and happy reading!',
    clipartId: 'christmas-tree',
  },
  {
    id: 'happy-holidays',
    label: 'Happy Holidays',
    season: 'Holiday',
    headline: 'Happy Holidays!',
    subline: 'Have a wonderful winter break with your family!',
    clipartId: 'snowman',
  },
  {
    id: 'seasons-greetings',
    label: 'Winter Wishes',
    season: 'Holiday',
    headline: 'Warm Winter Wishes!',
    subline: 'You made our classroom shine this season!',
    clipartId: 'gift',
  },
  {
    id: 'thank-you',
    label: 'Thank You',
    season: 'Year-Round',
    headline: 'Thank You!',
    subline: 'For being so kind, helpful, and thoughtful!',
    clipartId: 'apple',
  },
  {
    id: 'happy-birthday',
    label: 'Happy Birthday',
    season: 'Year-Round',
    headline: 'Happy Birthday!',
    subline: 'Wishing you a bright and joyful new year!',
    clipartId: 'balloon',
  },
  {
    id: 'great-job',
    label: 'You Did Great!',
    season: 'Year-Round',
    headline: 'Way to Go!',
    subline: 'So proud of your hard work and big smile!',
    clipartId: 'star',
  },
];

export interface HolidayCardsConfig {
  layout: HolidayCardLayout;
  headline: string;
  subline: string;
  fromText: string;
  studentNames: string[];
  clipartId: string;
  colorMode: ClipartColorMode;
  paperSize: PaperSizeOption;
}

export function normalizeCardNames(raw: string): string[] {
  const parts = raw
    .split(/[\n,]+/)
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, 32);
  return parts.length > 0 ? parts : ['', '', '', ''];
}

export async function generateHolidayCardsPdf(config: HolidayCardsConfig): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const { width, height } = getSheetSize(config.paperSize, 'portrait');
  const isBw = config.colorMode === 'bw';

  const borderAccent = isBw ? rgb(0.25, 0.25, 0.25) : rgb(0.18, 0.42, 0.42);
  const titleColor = isBw ? rgb(0.12, 0.12, 0.12) : rgb(0.75, 0.18, 0.2);
  const textDark = rgb(0.15, 0.18, 0.24);
  const textMuted = rgb(0.45, 0.48, 0.54);

  const item = getClipart(config.clipartId);
  let clipartImg = null;
  if (item) {
    try {
      const bytes = await fetchClipartBytesCached(item, config.colorMode);
      if (bytes) clipartImg = await pdfDoc.embedPng(bytes);
    } catch {
      clipartImg = null;
    }
  }

  const cols = 2;
  const rows = config.layout === 'cards-4' ? 2 : 4;
  const perPage = cols * rows;

  // Pad names to fill at least full pages cleanly
  const rawNames = config.studentNames.length > 0 ? config.studentNames : [''];
  const totalSlots = Math.ceil(rawNames.length / perPage) * perPage;
  const slots = Array.from({ length: totalSlots }, (_, i) => rawNames[i] ?? '');

  const margin = 32;
  const gap = 14;
  const cellW = (width - margin * 2 - gap * (cols - 1)) / cols;
  const cellH = (height - margin * 2 - 22 - gap * (rows - 1)) / rows;

  const safeHeadline = toWinAnsiSafe(config.headline.trim() || 'Happy Holidays!');
  const safeSubline = toWinAnsiSafe(config.subline.trim());
  const safeFrom = toWinAnsiSafe(config.fromText.trim());

  for (let pageIdx = 0; pageIdx < totalSlots / perPage; pageIdx++) {
    const page = pdfDoc.addPage([width, height]);

    for (let slotIdx = 0; slotIdx < perPage; slotIdx++) {
      const name = toWinAnsiSafe(slots[pageIdx * perPage + slotIdx]);
      const col = slotIdx % cols;
      const row = Math.floor(slotIdx / cols);

      const x = margin + col * (cellW + gap);
      const y = height - margin - (row + 1) * cellH - row * gap;

      // Dashed cut guide
      page.drawRectangle({
        x,
        y,
        width: cellW,
        height: cellH,
        borderColor: rgb(0.65, 0.7, 0.75),
        borderWidth: 1,
        borderDashArray: [4, 3],
        color: rgb(1, 1, 1),
      });

      // Inner decorative frame
      page.drawRectangle({
        x: x + 8,
        y: y + 8,
        width: cellW - 16,
        height: cellH - 16,
        borderColor: borderAccent,
        borderWidth: 1.5,
      });

      if (config.layout === 'cards-4') {
        // 4-per-page classroom greeting card
        if (clipartImg) {
          const imgSize = Math.min(92, cellH * 0.34);
          page.drawImage(clipartImg, {
            x: x + (cellW - imgSize) / 2,
            y: y + cellH - imgSize - 24,
            width: imgSize,
            height: imgSize,
          });
        }

        const hw = fontBold.widthOfTextAtSize(safeHeadline, 18);
        page.drawText(safeHeadline, {
          x: x + (cellW - hw) / 2,
          y: y + cellH * 0.45,
          size: 18,
          font: fontBold,
          color: titleColor,
        });

        if (safeSubline) {
          const subSize = safeSubline.length > 44 ? 8.5 : 9.5;
          const sw = fontRegular.widthOfTextAtSize(safeSubline, subSize);
          page.drawText(safeSubline, {
            x: x + Math.max(16, (cellW - sw) / 2),
            y: y + cellH * 0.36,
            size: subSize,
            font: fontRegular,
            color: textMuted,
          });
        }

        const toLabel = name ? `To: ${name}` : 'To: ______________________';
        page.drawText(toLabel, {
          x: x + 22,
          y: y + 48,
          size: 11,
          font: fontBold,
          color: textDark,
        });

        const fromLabel = safeFrom ? `From: ${safeFrom}` : 'From: ____________________';
        page.drawText(fromLabel, {
          x: x + 22,
          y: y + 26,
          size: 10.5,
          font: fontRegular,
          color: textDark,
        });
      } else {
        // 8-per-page gift tags with hole-punch circle
        page.drawCircle({
          x: x + 22,
          y: y + cellH / 2,
          size: 5,
          borderColor: borderAccent,
          borderWidth: 1.2,
          color: rgb(1, 1, 1),
        });

        if (clipartImg) {
          const imgSize = Math.min(64, cellH * 0.56);
          page.drawImage(clipartImg, {
            x: x + 36,
            y: y + (cellH - imgSize) / 2,
            width: imgSize,
            height: imgSize,
          });
        }

        const textX = x + 110;
        const headSize = safeHeadline.length > 18 ? 12.5 : 14.5;
        page.drawText(safeHeadline, {
          x: textX,
          y: y + cellH - 36,
          size: headSize,
          font: fontBold,
          color: titleColor,
        });

        const toLabel = name ? `To: ${name}` : 'To: _____________';
        page.drawText(toLabel, {
          x: textX,
          y: y + cellH / 2 - 4,
          size: 10.5,
          font: fontBold,
          color: textDark,
        });

        const fromLabel = safeFrom ? `From: ${safeFrom}` : 'From: ___________';
        page.drawText(fromLabel, {
          x: textX,
          y: y + 26,
          size: 9.5,
          font: fontRegular,
          color: textMuted,
        });
      }
    }

    const footerBrand = 'KinderESL.com · Free Printable Classroom Cards & Gift Tags';
    const fw = fontRegular.widthOfTextAtSize(footerBrand, 8);
    page.drawText(footerBrand, {
      x: (width - fw) / 2,
      y: 14,
      size: 8,
      font: fontRegular,
      color: textMuted,
    });
  }

  return pdfDoc.save();
}
