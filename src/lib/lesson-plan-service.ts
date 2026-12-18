import path from 'path';
import { getSiteUrl } from '@/config/site';
import { commitFiles, type CmsFileChange } from '@/lib/cms-storage';
import { dbGetLessonPlanBySlug, dbUpsertLessonPlan } from '@/lib/db';
import { submitIndexNowUrls } from '@/lib/indexnow';
import { isR2Configured, uploadBufferToR2 } from '@/lib/r2-storage';
import {
  LESSON_PLAN_META_DESCRIPTION_MAX,
  LESSON_PLAN_SEO_TITLE_MAX,
} from '@/lib/lesson-plan-seo';
import { parseVocabularyInput } from '@/lib/lesson-plan-vocabulary';
import { revalidateLessonPlans } from '@/lib/revalidation';
import type {
  LessonPlanFaq,
  LessonPlanRecord,
  LessonPlanStatus,
  LessonPlanStep,
} from '@/types/lesson-plan';

export class LessonPlanValidationError extends Error {
  statusCode: number;
  fields: Record<string, string>;

  constructor(
    message: string,
    fields: Record<string, string> = {},
    statusCode = 400
  ) {
    super(message);
    this.name = 'LessonPlanValidationError';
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

function parseStepsInput(val: unknown): LessonPlanStep[] {
  let raw = val;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      raw = JSON.parse(trimmed);
    } catch {
      throw new LessonPlanValidationError('Invalid steps JSON.', {
        steps: 'Must be a valid JSON array of lesson step objects.',
      });
    }
  }
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item): LessonPlanStep | null => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const stage = String(obj.stage ?? '').trim();
      const duration = String(obj.duration ?? '').trim();
      const title = String(obj.title ?? '').trim();
      const instructions = String(obj.instructions ?? '').trim();
      const teacherTip =
        obj.teacherTip !== undefined && obj.teacherTip !== null && String(obj.teacherTip).trim()
          ? String(obj.teacherTip).trim()
          : undefined;
      if (!title && !instructions) return null;
      return {
        stage: stage || 'Stage',
        duration: duration || '5 min',
        title,
        instructions,
        ...(teacherTip ? { teacherTip } : {}),
      };
    })
    .filter((s): s is LessonPlanStep => Boolean(s));
}

function parseFaqsInput(val: unknown): LessonPlanFaq[] {
  let raw = val;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      raw = JSON.parse(trimmed);
    } catch {
      throw new LessonPlanValidationError('Invalid faqs JSON.', {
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
    throw new LessonPlanValidationError(`Invalid ${fieldName} (expected ISO 8601 string).`, {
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
    throw new LessonPlanValidationError(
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
      throw new LessonPlanValidationError(`${fieldKey} must be a PDF file.`, {
        [fieldKey]: 'Expected application/pdf file.',
      });
    }
  } else {
    const isImage = file.type
      ? file.type.toLowerCase().startsWith('image/')
      : /\.(png|jpe?g|webp)$/i.test(lowerName);
    if (!isImage) {
      throw new LessonPlanValidationError(`${fieldKey} must be an image file.`, {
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
    return await uploadBufferToR2(`lesson-plans/${slug}/${safeName}`, buf, contentType);
  }

  const repoPath = `public/lesson-plans/${slug}/${safeName}`;
  fallbackChanges.push({ path: repoPath, contentBase64: buf.toString('base64') });
  return `/lesson-plans/${slug}/${safeName}`;
}

export async function parseLessonPlanRequest(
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
    throw new LessonPlanValidationError('Invalid JSON request body.');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new LessonPlanValidationError('Request body must be a JSON object.');
  }
  return { fields: body as Record<string, unknown>, formData: null };
}

export async function upsertLessonPlanFromInput(options: {
  fields: Record<string, unknown>;
  formData?: FormData | null;
  upsert: boolean;
  forcedSlug?: string;
  isPatch?: boolean;
}): Promise<{ lessonPlan: LessonPlanRecord; created: boolean }> {
  const { fields, formData, upsert, forcedSlug, isPatch } = options;
  const fieldErrors: Record<string, string> = {};

  const slug = String(forcedSlug || fields.slug || '').trim().toLowerCase();
  if (!slug || !SLUG_RE.test(slug)) {
    fieldErrors.slug = 'Slug is required and must be kebab-case (e.g. farm-animals-lesson-plan).';
  }

  const existing = slug ? await dbGetLessonPlanBySlug(slug) : null;
  if (isPatch && !existing) {
    throw new LessonPlanValidationError('Lesson plan not found.', {}, 404);
  }
  if (!isPatch && existing && !upsert) {
    throw new LessonPlanValidationError(
      `Lesson plan "${slug}" already exists. Use ?upsert=true to update.`,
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
  if (seoTitle.length > LESSON_PLAN_SEO_TITLE_MAX) {
    fieldErrors.seoTitle = `SEO title must be ${LESSON_PLAN_SEO_TITLE_MAX} characters or fewer (got ${seoTitle.length}).`;
  }

  const metaDescription =
    fields.metaDescription !== undefined
      ? String(fields.metaDescription).trim()
      : existing?.metaDescription || '';
  if (metaDescription.length > LESSON_PLAN_META_DESCRIPTION_MAX) {
    fieldErrors.metaDescription = `Meta description must be ${LESSON_PLAN_META_DESCRIPTION_MAX} characters or fewer (got ${metaDescription.length}).`;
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
  const durationMinutes =
    fields.durationMinutes !== undefined && fields.durationMinutes !== ''
      ? Math.max(5, Math.min(180, Number(fields.durationMinutes) || 30))
      : existing?.durationMinutes || 30;
  const level =
    fields.level !== undefined
      ? String(fields.level).trim() || 'Beginner'
      : existing?.level || 'Beginner';
  const prepTime =
    fields.prepTime !== undefined
      ? String(fields.prepTime).trim() || '5 min'
      : existing?.prepTime || '5 min';

  const objectives =
    fields.objectives !== undefined
      ? parseJsonStringArray(fields.objectives)
      : existing?.objectives || [];
  const vocabulary =
    fields.vocabulary !== undefined
      ? parseVocabularyInput(fields.vocabulary)
      : existing?.vocabulary || [];
  const sentenceFrames =
    fields.sentenceFrames !== undefined
      ? parseJsonStringArray(fields.sentenceFrames)
      : existing?.sentenceFrames || [];
  const materials =
    fields.materials !== undefined
      ? parseJsonStringArray(fields.materials)
      : existing?.materials || [];

  const steps =
    fields.steps !== undefined
      ? parseStepsInput(fields.steps)
      : existing?.steps || [];
  const teacherTips =
    fields.teacherTips !== undefined
      ? String(fields.teacherTips).trim()
      : existing?.teacherTips || '';
  const differentiation =
    fields.differentiation !== undefined
      ? String(fields.differentiation || '').trim() || null
      : existing?.differentiation ?? null;
  const faqs =
    fields.faqs !== undefined
      ? parseFaqsInput(fields.faqs)
      : existing?.faqs || [];

  const relatedSongSlug =
    fields.relatedSongSlug !== undefined
      ? String(fields.relatedSongSlug || '').trim() || null
      : existing?.relatedSongSlug ?? null;
  const relatedMiniBookSlug =
    fields.relatedMiniBookSlug !== undefined
      ? String(fields.relatedMiniBookSlug || '').trim() || null
      : existing?.relatedMiniBookSlug ?? null;
  const relatedWorksheetSlugs =
    fields.relatedWorksheetSlugs !== undefined
      ? parseJsonStringArray(fields.relatedWorksheetSlugs)
      : existing?.relatedWorksheetSlugs || [];
  const relatedToolSlugs =
    fields.relatedToolSlugs !== undefined
      ? parseJsonStringArray(fields.relatedToolSlugs)
      : existing?.relatedToolSlugs || [];

  if (Object.keys(fieldErrors).length > 0) {
    throw new LessonPlanValidationError('Validation failed.', fieldErrors, 400);
  }

  const fallbackChanges: CmsFileChange[] = [];

  const getFile = (name: string): File | null => {
    const f = formData?.get(name);
    return f instanceof File && f.size > 0 ? f : null;
  };

  const pdfFile = getFile('pdf');
  const pdfA4File = getFile('pdfA4');
  const coverFile = getFile('coverImage');
  const previewFile = getFile('previewImage');
  const pinFile = getFile('pinterestPin');

  const pdfUrl = pdfFile
    ? await storeUploadedFile(slug, pdfFile, 'pdf', `${slug}-lesson-plan.pdf`, 'pdf', fallbackChanges)
    : fields.pdfUrl !== undefined
    ? String(fields.pdfUrl || '').trim() || null
    : existing?.pdfUrl ?? null;

  const pdfUrlA4 = pdfA4File
    ? await storeUploadedFile(slug, pdfA4File, 'pdf', `${slug}-lesson-plan-a4.pdf`, 'pdfA4', fallbackChanges)
    : fields.pdfUrlA4 !== undefined
    ? String(fields.pdfUrlA4 || '').trim() || null
    : existing?.pdfUrlA4 ?? null;

  const coverImage = coverFile
    ? await storeUploadedFile(slug, coverFile, 'image', 'cover.png', 'coverImage', fallbackChanges)
    : fields.coverImage !== undefined
    ? String(fields.coverImage || '').trim() || null
    : existing?.coverImage ?? null;

  const previewImage = previewFile
    ? await storeUploadedFile(slug, previewFile, 'image', 'preview.png', 'previewImage', fallbackChanges)
    : fields.previewImage !== undefined
    ? String(fields.previewImage || '').trim() || null
    : existing?.previewImage ?? null;

  const pinterestPin = pinFile
    ? await storeUploadedFile(slug, pinFile, 'image', 'pinterest-pin.jpg', 'pinterestPin', fallbackChanges)
    : fields.pinterestPin !== undefined
    ? String(fields.pinterestPin || '').trim() || null
    : existing?.pinterestPin ?? null;

  if (fallbackChanges.length > 0) {
    await commitFiles(fallbackChanges, `feat(lesson-plans): upload assets for ${slug}`);
  }

  // Determine status & publishAt / publishedAt
  const requestedStatus =
    fields.status !== undefined ? String(fields.status).trim().toLowerCase() : existing?.status || 'draft';
  if (!['draft', 'scheduled', 'published'].includes(requestedStatus)) {
    throw new LessonPlanValidationError('Invalid status (use draft, scheduled, or published).', {
      status: 'Must be draft, scheduled, or published.',
    });
  }

  const publishAt =
    fields.publishAt !== undefined
      ? parseOptionalIsoDate(fields.publishAt, 'publishAt')
      : existing?.publishAt ?? null;

  let status: LessonPlanStatus = requestedStatus as LessonPlanStatus;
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
    if (!summary && steps.length === 0) {
      throw new LessonPlanValidationError(
        'Cannot publish a lesson plan without summary or steps.',
        {
          summary: !summary ? 'Required when publishing (or add at least 1 step).' : '',
          steps: steps.length === 0 ? 'Add at least 1 lesson step before publishing.' : '',
        }
      );
    }
    if (!publishedAt) {
      publishedAt = new Date().toISOString();
    }
  } else if (status === 'draft') {
    publishedAt = null;
  }

  const saved = await dbUpsertLessonPlan({
    id: existing?.id || slug,
    slug,
    title,
    seoTitle,
    metaDescription,
    summary,
    theme,
    ageRange,
    durationMinutes,
    level,
    prepTime,
    objectives,
    vocabulary,
    sentenceFrames,
    materials,
    steps,
    teacherTips,
    differentiation,
    faqs,
    pdfUrl,
    pdfUrlA4,
    coverImage,
    previewImage,
    pinterestPin,
    relatedSongSlug,
    relatedMiniBookSlug,
    relatedWorksheetSlugs,
    relatedToolSlugs,
    status,
    publishAt,
    publishedAt,
  });

  revalidateLessonPlans(slug, {
    songSlug: saved.relatedSongSlug || existing?.relatedSongSlug,
    miniBookSlug: saved.relatedMiniBookSlug || existing?.relatedMiniBookSlug,
  });

  if (saved.status === 'published' && saved.publishedAt) {
    const baseUrl = getSiteUrl();
    submitIndexNowUrls([
      `${baseUrl}/lesson-plans`,
      `${baseUrl}/lesson-plans/${saved.slug}`,
    ]).catch(() => {});
  }

  return { lessonPlan: saved, created: !existing };
}
