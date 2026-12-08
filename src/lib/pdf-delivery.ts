import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { fetchWorksheetBySlug } from '@/lib/worksheets-store';
import { drawAudioQrBadgePdf } from '@/lib/qr-pdf';
import { getSiteUrl } from '@/config/site';

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const SAFE_MARGIN = 18;

export async function handleWorksheetPdfDownload(
  request: Request,
  defaults: { paper: 'letter' | 'a4' } = { paper: 'letter' }
): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const rawSlug = searchParams.get('slug') || '';
  const slug = rawSlug.trim().toLowerCase();
  const variant: 'color' | 'bw' = searchParams.get('variant') === 'color' ? 'color' : 'bw';
  const rawPaper = searchParams.get('paper');
  const paper: 'letter' | 'a4' =
    rawPaper === 'a4' ? 'a4' : rawPaper === 'letter' ? 'letter' : defaults.paper;
  const includeQr = searchParams.get('qr') === '1' || searchParams.get('qr') === 'true';

  if (!/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: 'Invalid worksheet slug' }, { status: 400 });
  }

  const worksheet = await fetchWorksheetBySlug(slug);
  const targetPdfPath =
    variant === 'color' && worksheet?.colorPdfPath ? worksheet.colorPdfPath : worksheet?.pdfPath;

  if (!worksheet || !targetPdfPath) {
    return NextResponse.json({ error: 'Worksheet PDF not found' }, { status: 404 });
  }

  try {
    let sourceBytes: Uint8Array;
    if (/^https?:\/\//i.test(targetPdfPath)) {
      const upstream = await fetch(targetPdfPath, {
        headers: { 'x-ke-proxy': '1' },
      });
      if (!upstream.ok) {
        return NextResponse.json({ error: 'Unable to fetch source PDF' }, { status: 502 });
      }
      sourceBytes = new Uint8Array(await upstream.arrayBuffer());
    } else {
      const cleanRel = targetPdfPath.replace(/^\/+/, '');
      const localPath = path.join(process.cwd(), 'public', cleanRel);
      sourceBytes = new Uint8Array(await fs.readFile(localPath));
    }

    let outBytes: Uint8Array;
    const siteUrl = getSiteUrl().replace(/\/+$/, '');

    if (paper === 'letter' && !includeQr) {
      outBytes = sourceBytes;
    } else if (paper === 'letter' && includeQr) {
      const srcDoc = await PDFDocument.load(sourceBytes);
      const firstPage = srcDoc.getPages()[0];
      if (firstPage) {
        const { width: pw, height: ph } = firstPage.getSize();
        const fontBold = await srcDoc.embedFont(StandardFonts.HelveticaBold);
        drawAudioQrBadgePdf(firstPage, ph, {
          url: `${siteUrl}/listen/${slug}`,
          x: pw - 56,
          yTop: ph - 62,
          qrSize: 34,
          label: 'Scan & Listen',
          fontBold,
        });
      }
      outBytes = await srcDoc.save();
    } else {
      const srcDoc = await PDFDocument.load(sourceBytes);
      const outDoc = await PDFDocument.create();
      const srcPages = srcDoc.getPages();
      const maxW = A4_WIDTH - SAFE_MARGIN * 2;
      const maxH = A4_HEIGHT - SAFE_MARGIN * 2;

      for (let i = 0; i < srcPages.length; i++) {
        const embedded = await outDoc.embedPage(srcPages[i]);
        const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
        const drawW = embedded.width * scale;
        const drawH = embedded.height * scale;

        const outPage = outDoc.addPage([A4_WIDTH, A4_HEIGHT]);
        outPage.drawPage(embedded, {
          x: (A4_WIDTH - drawW) / 2,
          y: (A4_HEIGHT - drawH) / 2,
          width: drawW,
          height: drawH,
        });

        if (i === 0 && includeQr) {
          const fontBold = await outDoc.embedFont(StandardFonts.HelveticaBold);
          drawAudioQrBadgePdf(outPage, A4_HEIGHT, {
            url: `${siteUrl}/listen/${slug}`,
            x: A4_WIDTH - 56,
            yTop: A4_HEIGHT - 62,
            qrSize: 34,
            label: 'Scan & Listen',
            fontBold,
          });
        }
      }

      outBytes = await outDoc.save();
    }

    const fileSuffix = `${variant === 'color' ? '-color' : ''}${paper === 'a4' ? '-A4' : ''}${includeQr ? '-qr' : ''}`;

    return new NextResponse(Buffer.from(outBytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${slug}${fileSuffix}.pdf"`,
        'Cache-Control': 'public, max-age=86400, s-maxage=604800',
        Link: `<${siteUrl}/worksheets/${slug}>; rel="canonical"`,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to stream PDF';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
