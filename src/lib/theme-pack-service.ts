import path from 'path';
import { getSiteUrl } from '@/config/site';
import { commitFiles, type CmsFileChange } from '@/lib/cms-storage';
import { dbGetThemePackBySlug, dbUpsertThemePack } from '@/lib/db';
import { submitIndexNowUrls } from '@/lib/indexnow';
import { parseVocabularyInput } from '@/lib/lesson-plan-vocabulary';
import { isR2Configured, uploadBufferToR2 } from '@/lib/r2-storage';
import { revalidateThemePacks } from '@/lib/revalidation';
import type { LessonPlanFaq } from '@/types/lesson-plan';
import type { ThemePackRecord, ThemePackStatus } from '@/types/theme-pack';

export class ThemePackValidationError extends Error {
  statusCode: number;
  fields: Record<string, string>;

  constructor(
    message: string,
    fields: Record<string, string> = {},
    statusCode = 400
  ) {
    super(message);
    this.name = 'ThemePackValidationError';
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
        // fall through
      }
    }
    return trimmed
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function parseFaqsInput(val: unknown): LessonPlanFaq[] {
  let raw = val;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      raw = JSON.parse(trimmed);
    } catch {
      throw new ThemePackValidationError('Invalid faqs JSON.', {
        faqs: 'Must be a valid JSON array of { question, answer } objects.',
      });
    }
  }
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item): LessonPlanFaq | null => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const question = String(obj.question ?? '').trim();
      const answer = String(obj.answer ?? '').trim();
      if (!question || !answer) return null;
      return { question, answer };
    })
    .filter((f): f is LessonPlanFaq => Boolean(f));
}

function parseOptionalIsoDate(raw: unknown, fieldName = 'publishAt'): string | null {
  if (raw === null || raw === undefined || raw === '') return null;
  const parsed = new Date(String(raw));
  if (Number.isNaN(parsed.getTime())) {
    throw new ThemePackValidationError(`Invalid ${fieldName} (expected ISO 8601 string).`, {
      [fieldName]: 'Must be a valid ISO 8601 date/time string.',
    });
  }
  return parsed.toISOString();
}

function parseOptionalPositiveInt(val: unknown): number | null {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.floor(num);
}

function parseBooleanInput(val: unknown, fallback: boolean): boolean {
  if (val === undefined || val === null || val === '') return fallback;
  if (typeof val === 'boolean') return val;
  const s = String(val).trim().toLowerCase();
  if (s === 'false' || s === '0' || s === 'no') return false;
  if (s === 'true' || s === '1' || s === 'yes') return true;
  return fallback;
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
    throw new ThemePackValidationError(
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
      throw new ThemePackValidationError(`${fieldKey} must be a PDF file.`, {
        [fieldKey]: 'Expected application/pdf file.',
      });
    }
  } else {
    const isImage = file.type
      ? file.type.toLowerCase().startsWith('image/')
      : /\.(png|jpe?g|webp)$/i.test(lowerName);
    if (!isImage) {
      throw new ThemePackValidationError(`${fieldKey} must be an image file.`, {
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
    return await uploadBufferToR2(`theme-packs/${slug}/${safeName}`, buf, contentType);
  }

  const repoPath = `public/theme-packs/${slug}/${safeName}`;
  fallbackChanges.push({ path: repoPath, contentBase64: buf.toString('base64') });
  return `/theme-packs/${slug}/${safeName}`;
}

export async function parseThemePackRequest(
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ThemePackValidationError('Invalid JSON request body.');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ThemePackValidationError('Request body must be a JSON object.');
  }
  return { fields: body as Record<string, unknown>, formData: null };
}

export async function upsertThemePackFromInput(options: {
  fields: Record<string, unknown>;
  formData?: FormData | null;
  upsert: boolean;
  forcedSlug?: string;
  isPatch?: boolean;
}): Promise<{ themePack: ThemePackRecord; created: boolean }> {
  const { fields, formData, upsert, forcedSlug, isPatch } = options;
  const fieldErrors: Record<string, string> = {};

  const slug = String(forcedSlug || fields.slug || '').trim().toLowerCase();
  if (!slug || !SLUG_RE.test(slug)) {
    fieldErrors.slug = 'Slug is required and must be kebab-case (e.g. winter, farm-animals).';
  }

  const existing = slug ? await dbGetThemePackBySlug(slug) : null;
  if (isPatch && !existing) {
    throw new ThemePackValidationError('Theme pack not found.', {}, 404);
  }
  if (!isPatch && existing && !upsert) {
    throw new ThemePackValidationError(
      `Theme pack "${slug}" already exists. Use ?upsert=true to update.`,
      { slug: 'Already exists.' },
      409
    );
  }

  const title =
    fields.title !== undefined ? String(fields.title).trim() : existing?.title || '';
  if (!title) {
    fieldErrors.title = 'Title is required.';
  }

  const seoTitle =
    fields.seoTitle !== undefined
      ? String(fields.seoTitle).trim()
      : existing?.seoTitle || '';
  if (seoTitle.length > 70) {
    fieldErrors.seoTitle = `SEO title must be 70 characters or fewer (got ${seoTitle.length}).`;
  }

  const metaDescription =
    fields.metaDescription !== undefined
      ? String(fields.metaDescription).trim()
      : existing?.metaDescription || '';
  if (metaDescription.length > 158) {
    fieldErrors.metaDescription = `Meta description must be 158 characters or fewer (got ${metaDescription.length}).`;
  }

  const summary =
    fields.summary !== undefined
      ? String(fields.summary).trim()
      : existing?.summary || '';
  const theme =
    fields.theme !== undefined
      ? String(fields.theme).trim().toLowerCase()
      : existing?.theme || '';
  const ageRange =
    fields.ageRange !== undefined
      ? String(fields.ageRange).trim() || '3–6'
      : existing?.ageRange || '3–6';
  const level =
    fields.level !== undefined
      ? String(fields.level).trim() || 'Beginner'
      : existing?.level || 'Beginner';
  const durationLabel =
    fields.durationLabel !== undefined
      ? String(fields.durationLabel).trim() || '1 Week / 5 Lessons'
      : existing?.durationLabel || '1 Week / 5 Lessons';
  const prepTime =
    fields.prepTime !== undefined
      ? String(fields.prepTime).trim() || '5 min'
      : existing?.prepTime || '5 min';

  const whatIsInside =
    fields.whatIsInside !== undefined
      ? parseJsonStringArray(fields.whatIsInside)
      : existing?.whatIsInside || [];
  const howToUse =
    fields.howToUse !== undefined
      ? String(fields.howToUse).trim()
      : existing?.howToUse || '';
  const vocabulary =
    fields.vocabulary !== undefined
      ? parseVocabularyInput(fields.vocabulary)
      : existing?.vocabulary || [];
  const teacherTips =
    fields.teacherTips !== undefined
      ? String(fields.teacherTips).trim()
      : existing?.teacherTips || '';
  const faqs =
    fields.faqs !== undefined
      ? parseFaqsInput(fields.faqs)
      : existing?.faqs || [];

  const relatedLessonPlanSlugs =
    fields.relatedLessonPlanSlugs !== undefined
      ? parseJsonStringArray(fields.relatedLessonPlanSlugs)
      : existing?.relatedLessonPlanSlugs || [];
  const relatedWorksheetSlugs =
    fields.relatedWorksheetSlugs !== undefined
      ? parseJsonStringArray(fields.relatedWorksheetSlugs)
      : existing?.relatedWorksheetSlugs || [];
  const relatedMiniBookSlugs =
    fields.relatedMiniBookSlugs !== undefined
      ? parseJsonStringArray(fields.relatedMiniBookSlugs)
      : existing?.relatedMiniBookSlugs || [];
  const relatedSongSlugs =
    fields.relatedSongSlugs !== undefined
      ? parseJsonStringArray(fields.relatedSongSlugs)
      : existing?.relatedSongSlugs || [];
  const relatedToolSlugs =
    fields.relatedToolSlugs !== undefined
      ? parseJsonStringArray(fields.relatedToolSlugs)
      : existing?.relatedToolSlugs || [];
  const relatedGameSlugs =
    fields.relatedGameSlugs !== undefined
      ? parseJsonStringArray(fields.relatedGameSlugs)
      : existing?.relatedGameSlugs || [];
  const relatedListenSlugs =
    fields.relatedListenSlugs !== undefined
      ? parseJsonStringArray(fields.relatedListenSlugs)
      : existing?.relatedListenSlugs || [];

  const isAllFree = parseBooleanInput(
    fields.isAllFree,
    existing?.isAllFree ?? true
  );
  const pdfPageCount =
    fields.pdfPageCount !== undefined
      ? parseOptionalPositiveInt(fields.pdfPageCount)
      : existing?.pdfPageCount ?? null;
  const bundledWorksheetCount =
    fields.bundledWorksheetCount !== undefined
      ? parseOptionalPositiveInt(fields.bundledWorksheetCount)
      : existing?.bundledWorksheetCount ?? null;
  const bundledWorksheetSlugs =
    fields.bundledWorksheetSlugs !== undefined
      ? parseJsonStringArray(fields.bundledWorksheetSlugs)
      : existing?.bundledWorksheetSlugs || [];

  if (Object.keys(fieldErrors).length > 0) {
    throw new ThemePackValidationError('Validation failed.', fieldErrors, 400);
  }

  const fallbackChanges: CmsFileChange[] = [];

  const getFile = (name: string): File | null => {
    const f = formData?.get(name);
    return f instanceof File && f.size > 0 ? f : null;
  };

  const packPdfFile = getFile('packPdf');
  const packPdfA4File = getFile('packPdfA4');
  const coverFile = getFile('coverImage');
  const previewFile = getFile('previewImage');
  const pinFile = getFile('pinterestPin');

  const packPdfUrl = packPdfFile
    ? await storeUploadedFile(slug, packPdfFile, 'pdf', `${slug}-theme-pack.pdf`, 'packPdf', fallbackChanges)
    : fields.packPdfUrl !== undefined
    ? String(fields.packPdfUrl || '').trim() || null
    : existing?.packPdfUrl ?? null;

  const packPdfA4Url = packPdfA4File
    ? await storeUploadedFile(slug, packPdfA4File, 'pdf', `${slug}-theme-pack-a4.pdf`, 'packPdfA4', fallbackChanges)
    : fields.packPdfA4Url !== undefined
    ? String(fields.packPdfA4Url || '').trim() || null
    : existing?.packPdfA4Url ?? null;

  const coverImageUrl = coverFile
    ? await storeUploadedFile(slug, coverFile, 'image', 'cover.png', 'coverImage', fallbackChanges)
    : fields.coverImageUrl !== undefined
    ? String(fields.coverImageUrl || '').trim() || null
    : fields.coverImage !== undefined
    ? String(fields.coverImage || '').trim() || null
    : existing?.coverImageUrl ?? null;

  const previewImageUrl = previewFile
    ? await storeUploadedFile(slug, previewFile, 'image', 'preview.png', 'previewImage', fallbackChanges)
    : fields.previewImageUrl !== undefined
    ? String(fields.previewImageUrl || '').trim() || null
    : fields.previewImage !== undefined
    ? String(fields.previewImage || '').trim() || null
    : existing?.previewImageUrl ?? null;

  const pinterestPinUrl = pinFile
    ? await storeUploadedFile(slug, pinFile, 'image', 'pinterest-pin.jpg', 'pinterestPin', fallbackChanges)
    : fields.pinterestPinUrl !== undefined
    ? String(fields.pinterestPinUrl || '').trim() || null
    : fields.pinterestPin !== undefined
    ? String(fields.pinterestPin || '').trim() || null
    : existing?.pinterestPinUrl ?? null;

  if (fallbackChanges.length > 0) {
    await commitFiles(fallbackChanges, `feat(theme-packs): upload assets for ${slug}`);
  }

  const requestedStatus =
    fields.status !== undefined
      ? String(fields.status).trim().toLowerCase()
      : existing?.status || 'draft';
  if (!['draft', 'scheduled', 'published'].includes(requestedStatus)) {
    throw new ThemePackValidationError('Invalid status (use draft, scheduled, or published).', {
      status: 'Must be draft, scheduled, or published.',
    });
  }

  const publishAt =
    fields.publishAt !== undefined
      ? parseOptionalIsoDate(fields.publishAt, 'publishAt')
      : existing?.publishAt ?? null;

  let status: ThemePackStatus = requestedStatus as ThemePackStatus;
  let publishedAt: string | null = existing?.publishedAt ?? null;

  if (publishAt) {
    const isFuture = new Date(publishAt).getTime() > Date.now();
    if (isFuture && status !== 'draft') {
      status = 'scheduled';
      publishedAt = null;
    } else if (!isFuture && status === 'scheduled') {
      status = 'published';
      publishedAt = publishedAt || new Date().toISOString();
    }
  }

  if (status === 'published') {
    if (!summary && whatIsInside.length === 0) {
      throw new ThemePackValidationError(
        'Cannot publish a theme pack without summary or whatIsInside.',
        {
          summary: !summary ? 'Required when publishing (or provide whatIsInside).' : '',
          whatIsInside: whatIsInside.length === 0 ? 'Add at least 1 item to whatIsInside.' : '',
        }
      );
    }
    if (!publishedAt) {
      publishedAt = new Date().toISOString();
    }
  } else if (status === 'draft') {
    publishedAt = null;
  }

  const saved = await dbUpsertThemePack({
    id: existing?.id || slug,
    slug,
    title,
    seoTitle,
    metaDescription,
    summary,
    theme,
    ageRange,
    level,
    durationLabel,
    prepTime,
    whatIsInside,
    howToUse,
    vocabulary,
    teacherTips,
    faqs,
    relatedLessonPlanSlugs,
    relatedWorksheetSlugs,
    relatedMiniBookSlugs,
    relatedSongSlugs,
    relatedToolSlugs,
    relatedGameSlugs,
    relatedListenSlugs,
    packPdfUrl,
    packPdfA4Url,
    pdfPageCount,
    bundledWorksheetCount,
    bundledWorksheetSlugs,
    coverImageUrl,
    previewImageUrl,
    pinterestPinUrl,
    isAllFree,
    status,
    publishAt,
    publishedAt,
  });

  revalidateThemePacks(slug);

  if (saved.status === 'published' && saved.publishedAt) {
    const baseUrl = getSiteUrl();
    submitIndexNowUrls([
      `${baseUrl}/theme-packs`,
      `${baseUrl}/theme-packs/${saved.slug}`,
    ]).catch(() => {});
  }

  return { themePack: saved, created: !existing };
}
