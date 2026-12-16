import path from 'path';
import { getSiteUrl } from '@/config/site';
import { commitFiles, type CmsFileChange } from '@/lib/cms-storage';
import { dbGetMiniBookBySlug, dbUpsertMiniBook } from '@/lib/db';
import { submitIndexNowUrls } from '@/lib/indexnow';
import { isR2Configured, uploadBufferToR2 } from '@/lib/r2-storage';
import { revalidateMiniBooks } from '@/lib/revalidation';
import type { MiniBookRecord, MiniBookStatus } from '@/types/mini-book';

export class MiniBookValidationError extends Error {
  statusCode: number;
  fields: Record<string, string>;

  constructor(
    message: string,
    fields: Record<string, string> = {},
    statusCode = 400
  ) {
    super(message);
    this.name = 'MiniBookValidationError';
    this.fields = fields;
    this.statusCode = statusCode;
  }
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_PDF_BYTES = 25 * 1024 * 1024;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function sanitizeFileName(raw: string, fallback: string): string {
  const base = path.basename(raw || fallback).toLowerCase();
  const clean = base.replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  return clean || fallback;
}

function parseJsonStringArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map((v) => String(v ?? '').trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((v) => String(v ?? '').trim()).filter(Boolean);
        }
      } catch {
        // fall through to newline/comma split
      }
    }
    return trimmed
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function parseOptionalIsoDate(raw: unknown, fieldName = 'publishAt'): string | null {
  if (raw === null || raw === undefined || raw === '') return null;
  const parsed = new Date(String(raw));
  if (Number.isNaN(parsed.getTime())) {
    throw new MiniBookValidationError(`Invalid ${fieldName} (expected ISO 8601 string).`, {
      [fieldName]: 'Must be a valid ISO 8601 date/time string.',
    });
  }
  return parsed.toISOString();
}

async function storeUploadedFile(
  slug: string,
  file: File,
  kind: 'pdf' | 'image',
  defaultName: string,
  fieldKey: string,
  fallbackChanges: CmsFileChange[]
): Promise<string> {
  const maxBytes = kind === 'pdf' ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxBytes) {
    throw new MiniBookValidationError(
      `${fieldKey} exceeds ${kind === 'pdf' ? '25 MB' : '10 MB'} limit.`,
      { [fieldKey]: `File exceeds ${kind === 'pdf' ? '25 MB' : '10 MB'} limit.` }
    );
  }

  const lowerName = file.name.toLowerCase();
  if (kind === 'pdf') {
    const isPdf = file.type
      ? file.type.toLowerCase() === 'application/pdf'
      : lowerName.endsWith('.pdf');
    if (!isPdf) {
      throw new MiniBookValidationError(`${fieldKey} must be a PDF file.`, {
        [fieldKey]: 'Expected application/pdf file.',
      });
    }
  } else {
    const isImage = file.type
      ? file.type.toLowerCase().startsWith('image/')
      : /\.(png|jpe?g|webp)$/i.test(lowerName);
    if (!isImage) {
      throw new MiniBookValidationError(`${fieldKey} must be an image file.`, {
        [fieldKey]: 'Expected PNG, JPG, or WebP image file.',
      });
    }
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const safeName = sanitizeFileName(file.name, defaultName);
  const contentType =
    file.type ||
    (kind === 'pdf'
      ? 'application/pdf'
      : lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')
      ? 'image/jpeg'
      : lowerName.endsWith('.webp')
      ? 'image/webp'
      : 'image/png');

  if (isR2Configured()) {
    return await uploadBufferToR2(`mini-books/${slug}/${safeName}`, buf, contentType);
  }

  const repoPath = `public/mini-books/${slug}/${safeName}`;
  fallbackChanges.push({ path: repoPath, contentBase64: buf.toString('base64') });
  return `/mini-books/${slug}/${safeName}`;
}

export async function parseMiniBookRequest(
  request: Request
): Promise<{ fields: Record<string, unknown>; formData: FormData | null }> {
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData();
    const fields: Record<string, unknown> = {};
    for (const [key, value] of formData.entries()) {
      if (!(value instanceof File)) {
        fields[key] = value;
      }
    }
    return { fields, formData };
  }

  const body = (await request.json()) as Record<string, unknown>;
  return { fields: body || {}, formData: null };
}

export async function upsertMiniBookFromInput(params: {
  fields: Record<string, unknown>;
  formData: FormData | null;
  upsert: boolean;
  forcedSlug?: string;
  isPatch?: boolean;
}): Promise<{ miniBook: MiniBookRecord; created: boolean }> {
  const { fields, formData, upsert, forcedSlug, isPatch } = params;
  const rawSlug = forcedSlug ?? String(fields.slug ?? '').trim().toLowerCase();
  const fieldErrors: Record<string, string> = {};

  if (!rawSlug || !SLUG_RE.test(rawSlug)) {
    fieldErrors.slug = 'Slug must be kebab-case (lowercase letters, numbers, and hyphens).';
  }

  const existing = rawSlug ? await dbGetMiniBookBySlug(rawSlug) : null;
  if (existing && !upsert && !isPatch) {
    throw new MiniBookValidationError(
      `Mini book "${rawSlug}" already exists. Pass ?upsert=true to update.`,
      { slug: 'Mini book already exists.' },
      409
    );
  }
  if (isPatch && !existing) {
    throw new MiniBookValidationError(
      `Mini book "${rawSlug}" not found.`,
      { slug: 'Not found.' },
      404
    );
  }

  const title =
    fields.title !== undefined
      ? String(fields.title ?? '').trim()
      : (existing?.title ?? '');
  if (!title) {
    fieldErrors.title = 'Title is required.';
  }

  const seoTitle =
    fields.seoTitle !== undefined
      ? String(fields.seoTitle ?? '').trim()
      : (existing?.seoTitle ?? '');
  if (seoTitle.length > 48) {
    fieldErrors.seoTitle = `seoTitle must be <= 48 characters (got ${seoTitle.length}).`;
  }

  const metaDescription =
    fields.metaDescription !== undefined
      ? String(fields.metaDescription ?? '').trim()
      : (existing?.metaDescription ?? '');
  if (metaDescription.length > 158) {
    fieldErrors.metaDescription = `metaDescription must be <= 158 characters (got ${metaDescription.length}).`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new MiniBookValidationError(
      Object.values(fieldErrors).join(' '),
      fieldErrors,
      400
    );
  }

  // Process uploaded files (if multipart/form-data)
  const fallbackChanges: CmsFileChange[] = [];
  let uploadedPdfUrl: string | undefined;
  let uploadedPdfUrlA4: string | undefined;
  let uploadedBigBookPdfUrl: string | undefined;
  let uploadedColorPdfUrl: string | undefined;
  let uploadedColorPdfUrlA4: string | undefined;
  let uploadedColorBigBookPdfUrl: string | undefined;
  let uploadedPreviewImage: string | undefined;
  let uploadedCoverImage: string | undefined;
  let uploadedPinterestPin: string | undefined;

  if (formData) {
    const pdfFile = formData.get('pdf');
    if (pdfFile instanceof File && pdfFile.size > 0) {
      uploadedPdfUrl = await storeUploadedFile(
        rawSlug,
        pdfFile,
        'pdf',
        `${rawSlug}.pdf`,
        'pdf',
        fallbackChanges
      );
    }

    const pdfA4File = formData.get('pdfA4');
    if (pdfA4File instanceof File && pdfA4File.size > 0) {
      uploadedPdfUrlA4 = await storeUploadedFile(
        rawSlug,
        pdfA4File,
        'pdf',
        `${rawSlug}-a4.pdf`,
        'pdfA4',
        fallbackChanges
      );
    }

    const bigBookFile = formData.get('bigBookPdf');
    if (bigBookFile instanceof File && bigBookFile.size > 0) {
      uploadedBigBookPdfUrl = await storeUploadedFile(
        rawSlug,
        bigBookFile,
        'pdf',
        `${rawSlug}-big-book.pdf`,
        'bigBookPdf',
        fallbackChanges
      );
    }

    const colorPdfFile = formData.get('colorPdf');
    if (colorPdfFile instanceof File && colorPdfFile.size > 0) {
      uploadedColorPdfUrl = await storeUploadedFile(
        rawSlug,
        colorPdfFile,
        'pdf',
        `${rawSlug}-color.pdf`,
        'colorPdf',
        fallbackChanges
      );
    }

    const colorPdfA4File = formData.get('colorPdfA4');
    if (colorPdfA4File instanceof File && colorPdfA4File.size > 0) {
      uploadedColorPdfUrlA4 = await storeUploadedFile(
        rawSlug,
        colorPdfA4File,
        'pdf',
        `${rawSlug}-color-a4.pdf`,
        'colorPdfA4',
        fallbackChanges
      );
    }

    const colorBigBookFile = formData.get('colorBigBookPdf');
    if (colorBigBookFile instanceof File && colorBigBookFile.size > 0) {
      uploadedColorBigBookPdfUrl = await storeUploadedFile(
        rawSlug,
        colorBigBookFile,
        'pdf',
        `${rawSlug}-color-big-book.pdf`,
        'colorBigBookPdf',
        fallbackChanges
      );
    }

    const previewFile = formData.get('previewImage');
    if (previewFile instanceof File && previewFile.size > 0) {
      uploadedPreviewImage = await storeUploadedFile(
        rawSlug,
        previewFile,
        'image',
        'preview.png',
        'previewImage',
        fallbackChanges
      );
    }

    const coverFile = formData.get('coverImage');
    if (coverFile instanceof File && coverFile.size > 0) {
      uploadedCoverImage = await storeUploadedFile(
        rawSlug,
        coverFile,
        'image',
        'cover.png',
        'coverImage',
        fallbackChanges
      );
    }

    const pinFile = formData.get('pinterestPin');
    if (pinFile instanceof File && pinFile.size > 0) {
      uploadedPinterestPin = await storeUploadedFile(
        rawSlug,
        pinFile,
        'image',
        'pinterest-pin.jpg',
        'pinterestPin',
        fallbackChanges
      );
    }
  }

  if (fallbackChanges.length > 0) {
    await commitFiles(fallbackChanges, `chore(mini-books): upload assets for ${rawSlug}`);
  }

  const pdfUrl =
    uploadedPdfUrl ??
    (fields.pdfUrl !== undefined ? String(fields.pdfUrl ?? '').trim() : (existing?.pdfUrl ?? ''));
  const pdfUrlA4 =
    uploadedPdfUrlA4 ??
    (fields.pdfUrlA4 !== undefined
      ? (String(fields.pdfUrlA4 ?? '').trim() || null)
      : (existing?.pdfUrlA4 ?? null));
  const bigBookPdfUrl =
    uploadedBigBookPdfUrl ??
    (fields.bigBookPdfUrl !== undefined
      ? (String(fields.bigBookPdfUrl ?? '').trim() || null)
      : (existing?.bigBookPdfUrl ?? null));
  const colorPdfUrl =
    uploadedColorPdfUrl ??
    (fields.colorPdfUrl !== undefined
      ? (String(fields.colorPdfUrl ?? '').trim() || null)
      : (existing?.colorPdfUrl ?? null));
  const colorPdfUrlA4 =
    uploadedColorPdfUrlA4 ??
    (fields.colorPdfUrlA4 !== undefined
      ? (String(fields.colorPdfUrlA4 ?? '').trim() || null)
      : (existing?.colorPdfUrlA4 ?? null));
  const colorBigBookPdfUrl =
    uploadedColorBigBookPdfUrl ??
    (fields.colorBigBookPdfUrl !== undefined
      ? (String(fields.colorBigBookPdfUrl ?? '').trim() || null)
      : (existing?.colorBigBookPdfUrl ?? null));
  const previewImage =
    uploadedPreviewImage ??
    (fields.previewImage !== undefined
      ? (String(fields.previewImage ?? '').trim() || null)
      : (existing?.previewImage ?? null));
  const coverImage =
    uploadedCoverImage ??
    (fields.coverImage !== undefined
      ? (String(fields.coverImage ?? '').trim() || null)
      : (existing?.coverImage ?? null));
  const pinterestPin =
    uploadedPinterestPin ??
    (fields.pinterestPin !== undefined
      ? (String(fields.pinterestPin ?? '').trim() || null)
      : (existing?.pinterestPin ?? null));

  const rawStatus = fields.status ? String(fields.status).trim().toLowerCase() : undefined;
  if (rawStatus && !['draft', 'scheduled', 'published'].includes(rawStatus)) {
    throw new MiniBookValidationError('status must be "draft", "scheduled", or "published".', {
      status: 'Invalid status value.',
    });
  }

  const publishAtIso =
    'publishAt' in fields ? parseOptionalIsoDate(fields.publishAt) : (existing?.publishAt ?? null);

  let status: MiniBookStatus;
  let publishedAt: string | null;
  if (rawStatus === 'draft') {
    status = 'draft';
    publishedAt = null;
  } else if (publishAtIso && new Date(publishAtIso).getTime() > Date.now()) {
    status = 'scheduled';
    publishedAt = null;
  } else if (isPatch && !rawStatus && existing?.status === 'draft' && !publishAtIso) {
    status = 'draft';
    publishedAt = null;
  } else {
    status = 'published';
    publishedAt = existing?.publishedAt || new Date().toISOString();
  }

  if (status === 'published' && !pdfUrl) {
    throw new MiniBookValidationError(
      'Cannot publish mini book without a PDF (upload "pdf" or provide "pdfUrl").',
      { pdf: 'PDF file or pdfUrl is required to publish.' }
    );
  }

  const intro =
    fields.intro !== undefined ? String(fields.intro ?? '') : (existing?.intro ?? '');
  const howToUse =
    fields.howToUse !== undefined ? String(fields.howToUse ?? '') : (existing?.howToUse ?? '');
  const theme =
    fields.theme !== undefined ? String(fields.theme ?? '').trim() : (existing?.theme ?? '');
  const ageRange =
    fields.ageRange !== undefined
      ? (String(fields.ageRange ?? '3-6').trim() || '3-6')
      : (existing?.ageRange ?? '3-6');
  const vocabulary =
    fields.vocabulary !== undefined
      ? parseJsonStringArray(fields.vocabulary)
      : (existing?.vocabulary ?? []);
  const pageTexts =
    fields.pageTexts !== undefined
      ? parseJsonStringArray(fields.pageTexts)
      : (existing?.pageTexts ?? []);
  const relatedSongSlug =
    fields.relatedSongSlug !== undefined
      ? (String(fields.relatedSongSlug ?? '').trim() || null)
      : (existing?.relatedSongSlug ?? null);
  const relatedWorksheetSlugs =
    fields.relatedWorksheetSlugs !== undefined
      ? parseJsonStringArray(fields.relatedWorksheetSlugs)
      : (existing?.relatedWorksheetSlugs ?? []);

  const saved = await dbUpsertMiniBook({
    id: fields.id ? String(fields.id).trim() : (existing?.id ?? rawSlug),
    slug: rawSlug,
    title,
    seoTitle,
    metaDescription,
    intro,
    howToUse,
    theme,
    ageRange,
    vocabulary,
    pageTexts,
    pdfUrl,
    pdfUrlA4,
    bigBookPdfUrl,
    colorPdfUrl,
    colorPdfUrlA4,
    colorBigBookPdfUrl,
    previewImage,
    coverImage,
    pinterestPin,
    relatedSongSlug,
    relatedWorksheetSlugs,
    status,
    publishAt: publishAtIso,
    publishedAt,
  });

  if (saved.status === 'published') {
    revalidateMiniBooks(saved.slug, saved.relatedSongSlug);
    const siteUrl = getSiteUrl();
    void submitIndexNowUrls([
      `${siteUrl}/mini-books/${saved.slug}`,
      `${siteUrl}/mini-books`,
    ]);
  }

  return { miniBook: saved, created: !existing };
}
