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

export type CertificateTheme = 'teal-gold' | 'sunny' | 'bw';

export interface CertificatePreset {
  id: string;
  label: string;
  awardTitle: string;
  reasonLine: string;
  clipartId: string;
}

export const CERTIFICATE_PRESETS: CertificatePreset[] = [
  {
    id: 'star',
    label: 'Star of the Week',
    awardTitle: 'Star of the Week',
    reasonLine: 'For shining bright, being kind, and doing amazing work in class!',
    clipartId: 'star',
  },
  {
    id: 'alphabet',
    label: 'Alphabet Master',
    awardTitle: 'Alphabet Master',
    reasonLine: 'For learning letter names, sounds, and writing with pride!',
    clipartId: 'apple',
  },
  {
    id: 'reading',
    label: 'Reading Superstar',
    awardTitle: 'Reading Superstar',
    reasonLine: 'For practicing sight words and reading stories with confidence!',
    clipartId: 'book',
  },
  {
    id: 'esl',
    label: 'English Superstar',
    awardTitle: 'English Superstar',
    reasonLine: 'For speaking, listening, and learning new English words every day!',
    clipartId: 'owl',
  },
  {
    id: '100-days',
    label: '100 Days of School',
    awardTitle: '100 Days of School!',
    reasonLine: 'For 100 wonderful days of learning, growing, and smiling together!',
    clipartId: 'rocket',
  },
];

export interface CertificateConfig {
  awardTitle: string;
  studentNames: string[];
  reasonLine: string;
  teacherName: string;
  dateText: string;
  clipartId: string;
  theme: CertificateTheme;
  colorMode: ClipartColorMode;
  paperSize: PaperSizeOption;
}

export function normalizeStudentNames(raw: string): string[] {
  const names = raw
    .split(/[\n,;]+/)
    .map((s) => toWinAnsiSafe(s).trim())
    .filter((s) => s.length >= 1 && s.length <= 36);
  const unique = Array.from(new Set(names));
  return (unique.length > 0 ? unique : ['Emma']).slice(0, 30);
}

export async function generateCertificatePdf(
  config: CertificateConfig
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontItalic = await doc.embedFont(StandardFonts.HelveticaOblique);

  const { width: pageW, height: pageH } = getSheetSize(config.paperSize, 'landscape');
  const toY = (yTop: number) => pageH - yTop;

  const palette =
    config.theme === 'bw'
      ? {
          bg: rgb(1, 1, 1),
          outer: rgb(0.15, 0.15, 0.15),
          inner: rgb(0.45, 0.45, 0.45),
          accent: rgb(0.15, 0.15, 0.15),
          pillBg: rgb(0.95, 0.95, 0.95),
          ink: rgb(0.08, 0.08, 0.08),
          muted: rgb(0.35, 0.35, 0.35),
        }
      : config.theme === 'sunny'
      ? {
          bg: rgb(1, 0.99, 0.96),
          outer: rgb(0.92, 0.65, 0.18),
          inner: rgb(0.18, 0.42, 0.42),
          accent: rgb(0.85, 0.52, 0.12),
          pillBg: rgb(0.99, 0.94, 0.8),
          ink: rgb(0.08, 0.12, 0.18),
          muted: rgb(0.36, 0.42, 0.5),
        }
      : {
          bg: rgb(0.98, 0.99, 0.99),
          outer: rgb(0.18, 0.42, 0.42),
          inner: rgb(0.95, 0.71, 0.27),
          accent: rgb(0.18, 0.42, 0.42),
          pillBg: rgb(0.94, 0.97, 0.97),
          ink: rgb(0.06, 0.09, 0.16),
          muted: rgb(0.39, 0.45, 0.55),
        };

  const clipartItem = getClipart(config.clipartId);
  let embeddedClipart = null;
  if (clipartItem) {
    const bytes = await fetchClipartBytesCached(
      clipartItem,
      config.theme === 'bw' ? 'bw' : config.colorMode
    );
    if (bytes) {
      try {
        embeddedClipart = await doc.embedPng(bytes);
      } catch {
        embeddedClipart = null;
      }
    }
  }

  const students = config.studentNames.slice(0, 30);
  for (const studentName of students) {
    const page = doc.addPage([pageW, pageH]);

    // Soft background
    page.drawRectangle({
      x: 0,
      y: 0,
      width: pageW,
      height: pageH,
      color: palette.bg,
    });

    // Double certificate border
    page.drawRectangle({
      x: 24,
      y: 24,
      width: pageW - 48,
      height: pageH - 48,
      color: rgb(1, 1, 1),
      borderColor: palette.outer,
      borderWidth: 5,
    });
    page.drawRectangle({
      x: 34,
      y: 34,
      width: pageW - 68,
      height: pageH - 68,
      borderColor: palette.inner,
      borderWidth: 2,
    });

    // Top Award Title Banner
    const titleStr = toWinAnsiSafe(config.awardTitle || 'Certificate of Achievement').toUpperCase();
    const bannerW = Math.min(pageW - 140, Math.max(320, fontBold.widthOfTextAtSize(titleStr, 26) + 64));
    const bannerX = (pageW - bannerW) / 2;
    page.drawRectangle({
      x: bannerX,
      y: toY(112),
      width: bannerW,
      height: 46,
      color: palette.pillBg,
      borderColor: palette.inner,
      borderWidth: 1.5,
    });
    const tw = fontBold.widthOfTextAtSize(titleStr, 24);
    page.drawText(titleStr, {
      x: (pageW - tw) / 2,
      y: toY(98),
      size: 24,
      font: fontBold,
      color: palette.accent,
    });

    // Mascot Clipart
    if (embeddedClipart) {
      const dims = embeddedClipart.scale(1);
      const scale = Math.min(82 / dims.width, 82 / dims.height);
      const dw = dims.width * scale;
      const dh = dims.height * scale;
      page.drawImage(embeddedClipart, {
        x: (pageW - dw) / 2,
        y: toY(128 + dh),
        width: dw,
        height: dh,
      });
    }

    // "THIS CERTIFICATE IS PROUDLY PRESENTED TO"
    const subStr = 'THIS CERTIFICATE IS PROUDLY PRESENTED TO';
    const subW = fontBold.widthOfTextAtSize(subStr, 11);
    page.drawText(subStr, {
      x: (pageW - subW) / 2,
      y: toY(242),
      size: 11,
      font: fontBold,
      color: palette.muted,
    });

    // Student Name
    const cleanStudent = toWinAnsiSafe(studentName);
    const nameSize = cleanStudent.length > 20 ? 32 : 42;
    const nw = fontBold.widthOfTextAtSize(cleanStudent, nameSize);
    page.drawText(cleanStudent, {
      x: (pageW - nw) / 2,
      y: toY(304),
      size: nameSize,
      font: fontBold,
      color: palette.ink,
    });

    // Underline under student name
    page.drawLine({
      start: { x: pageW / 2 - 190, y: toY(316) },
      end: { x: pageW / 2 + 190, y: toY(316) },
      thickness: 1.5,
      color: palette.inner,
    });

    // Reason line
    const reason = toWinAnsiSafe(config.reasonLine || 'For outstanding effort and kindness in class!');
    const rSize = reason.length > 62 ? 12 : 14;
    const rw = fontItalic.widthOfTextAtSize(reason, rSize);
    page.drawText(reason, {
      x: (pageW - rw) / 2,
      y: toY(356),
      size: rSize,
      font: fontItalic,
      color: palette.muted,
    });

    // Signature & Date lines
    const sigY = pageH - 96;
    const leftX = 110;
    const rightX = pageW - 290;

    page.drawLine({
      start: { x: leftX, y: toY(sigY) },
      end: { x: leftX + 180, y: toY(sigY) },
      thickness: 1,
      color: palette.ink,
    });
    const teacherStr = toWinAnsiSafe(config.teacherName || 'Teacher');
    const tW = fontBold.widthOfTextAtSize(teacherStr, 11);
    page.drawText(teacherStr, {
      x: leftX + (180 - tW) / 2,
      y: toY(sigY - 8),
      size: 11,
      font: fontBold,
      color: palette.ink,
    });
    page.drawText('Teacher / Presenter', {
      x: leftX + 46,
      y: toY(sigY + 15),
      size: 9,
      font: fontRegular,
      color: palette.muted,
    });

    page.drawLine({
      start: { x: rightX, y: toY(sigY) },
      end: { x: rightX + 180, y: toY(sigY) },
      thickness: 1,
      color: palette.ink,
    });
    const dateStr = toWinAnsiSafe(config.dateText || '');
    if (dateStr) {
      const dW = fontBold.widthOfTextAtSize(dateStr, 11);
      page.drawText(dateStr, {
        x: rightX + (180 - dW) / 2,
        y: toY(sigY - 8),
        size: 11,
        font: fontBold,
        color: palette.ink,
      });
    }
    page.drawText('Date', {
      x: rightX + 78,
      y: toY(sigY + 15),
      size: 9,
      font: fontRegular,
      color: palette.muted,
    });

    // Subtle footer
    const foot = 'KinderESL.com · Free Classroom Awards';
    const fw = fontRegular.widthOfTextAtSize(foot, 8);
    page.drawText(foot, {
      x: (pageW - fw) / 2,
      y: toY(pageH - 44),
      size: 8,
      font: fontRegular,
      color: palette.muted,
    });
  }

  return doc.save();
}
