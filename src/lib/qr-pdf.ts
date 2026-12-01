import QRCode from 'qrcode';
import type { PDFDocument, PDFPage, PDFFont } from 'pdf-lib';
import { PDF_PALETTE, toWinAnsiSafe } from '@/lib/pdf-stroke-utils';
import { buildListenSharePath, resolveListenWords } from '@/lib/audio';

/**
 * Draws a crisp vector QR code badge on a pdf-lib PDFPage so printed worksheets
 * link directly to the mobile Tap & Listen audio page.
 */
export function drawAudioQrBadgePdf(
  page: PDFPage,
  pageH: number,
  options: {
    url: string;
    x: number;
    yTop: number;
    qrSize?: number;
    label?: string;
    fontBold?: PDFFont;
  }
) {
  const qrSize = options.qrSize ?? 48;
  const pad = 4;
  const labelH = options.label && options.fontBold ? 11 : 0;
  const boxW = qrSize + pad * 2;
  const boxH = qrSize + pad * 2 + labelH;
  const toY = (yTop: number) => pageH - yTop;

  page.drawRectangle({
    x: options.x,
    y: toY(options.yTop + boxH),
    width: boxW,
    height: boxH,
    color: PDF_PALETTE.white,
    borderColor: PDF_PALETTE.tealBorder,
    borderWidth: 0.9,
  });

  const qr = QRCode.create(options.url, { errorCorrectionLevel: 'M' });
  const modules = qr.modules;
  const count = modules.size;
  const cell = qrSize / count;
  const originX = options.x + pad;
  const originYTop = options.yTop + pad;

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (modules.get(r, c)) {
        page.drawRectangle({
          x: originX + c * cell,
          y: toY(originYTop + (r + 1) * cell),
          width: cell + 0.08,
          height: cell + 0.08,
          color: PDF_PALETTE.inkDark,
        });
      }
    }
  }

  if (options.label && options.fontBold) {
    const txt = toWinAnsiSafe(options.label);
    const tw = options.fontBold.widthOfTextAtSize(txt, 6.5);
    page.drawText(txt, {
      x: options.x + (boxW - tw) / 2,
      y: toY(options.yTop + qrSize + pad + 8.5),
      size: 6.5,
      font: options.fontBold,
      color: PDF_PALETTE.teal,
    });
  }
}

export function stampAudioQrOnFirstPage(
  doc: PDFDocument,
  options: {
    wordIdsOrNames: string[];
    title?: string;
    fontBold: PDFFont;
  }
) {
  const firstPage = doc.getPages()[0];
  if (!firstPage) return;

  const resolved = resolveListenWords(options.wordIdsOrNames);
  if (resolved.length === 0) return;

  const listenPath = buildListenSharePath(
    resolved.map((r) => r.id),
    options.title
  );
  const { width: pw, height: ph } = firstPage.getSize();
  drawAudioQrBadgePdf(firstPage, ph, {
    url: `https://kinderesl.com${listenPath}`,
    x: pw - 52,
    yTop: ph - 54,
    qrSize: 30,
    label: 'Scan & Listen',
    fontBold: options.fontBold,
  });
}
