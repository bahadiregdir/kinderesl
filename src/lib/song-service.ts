import { getSiteUrl } from '@/config/site';
import {
  dbGetSongBySlug,
  dbUpsertSong,
} from '@/lib/db';
import { submitIndexNowUrls } from '@/lib/indexnow';
import { revalidateSongs } from '@/lib/revalidation';
import type {
  SongAction,
  SongRecord,
  SongStatus,
  SongUpsertInput,
} from '@/types/song';

export class SongValidationError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'SongValidationError';
    this.statusCode = statusCode;
  }
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function normalizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return Array.from(
    new Set(val.map((v) => String(v ?? '').trim()).filter(Boolean))
  );
}

function normalizeActions(val: unknown): SongAction[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is Record<string, unknown> =>
      Boolean(item && typeof item === 'object')
    )
    .map((item) => ({
      line: String(item.line ?? '').trim(),
      motion: String(item.motion ?? '').trim(),
    }))
    .filter((a) => a.line || a.motion);
}

function parseOptionalIsoDate(raw: unknown): string | null {
  if (raw === null || raw === undefined || raw === '') return null;
  const parsed = new Date(String(raw));
  if (Number.isNaN(parsed.getTime())) {
    throw new SongValidationError('Invalid publishAt date (expected ISO 8601 string).');
  }
  return parsed.toISOString();
}

export function resolveSongPublishState(
  requestedStatus: SongStatus | undefined,
  publishAtIso: string | null,
  existingPublishedAt: string | null
): { status: SongStatus; publishAt: string | null; publishedAt: string | null } {
  const nowMs = Date.now();

  if (requestedStatus === 'draft') {
    return {
      status: 'draft',
      publishAt: publishAtIso,
      publishedAt: null,
    };
  }

  if (publishAtIso && new Date(publishAtIso).getTime() > nowMs) {
    return {
      status: 'scheduled',
      publishAt: publishAtIso,
      publishedAt: null,
    };
  }

  return {
    status: 'published',
    publishAt: publishAtIso,
    publishedAt: existingPublishedAt || new Date().toISOString(),
  };
}

export function assertPublishableSong(fields: {
  status: SongStatus;
  youtubeId: string | null;
  lyrics: string;
  intro: string;
}) {
  if (fields.status !== 'published') return;
  const missing: string[] = [];
  if (!fields.youtubeId?.trim()) missing.push('youtubeId');
  if (!fields.lyrics.trim()) missing.push('lyrics');
  if (!fields.intro.trim()) missing.push('intro');
  if (missing.length > 0) {
    throw new SongValidationError(
      `Cannot set status to "published": missing required field(s): ${missing.join(', ')}.`
    );
  }
}

export async function upsertSongFromBody(
  body: Record<string, unknown>,
  options: { upsert: boolean }
): Promise<{ song: SongRecord; created: boolean }> {
  const slug = String(body.slug ?? '').trim().toLowerCase();
  if (!slug || !SLUG_RE.test(slug)) {
    throw new SongValidationError(
      'Invalid or missing slug (use lowercase letters, numbers, and hyphens).'
    );
  }

  const title = String(body.title ?? '').trim();
  if (!title) {
    throw new SongValidationError('Missing required field: title.');
  }

  const existing = await dbGetSongBySlug(slug);
  if (existing && !options.upsert) {
    throw new SongValidationError(
      `Song "${slug}" already exists. Pass ?upsert=true to update.`,
      409
    );
  }

  const rawStatus = body.status ? String(body.status).trim().toLowerCase() : undefined;
  if (rawStatus && !['draft', 'scheduled', 'published'].includes(rawStatus)) {
    throw new SongValidationError('status must be "draft", "scheduled", or "published".');
  }

  const publishAtIso =
    'publishAt' in body ? parseOptionalIsoDate(body.publishAt) : (existing?.publishAt ?? null);

  const requestedStatus = rawStatus as SongStatus | undefined;
  const resolved = resolveSongPublishState(
    requestedStatus,
    publishAtIso,
    existing?.publishedAt ?? null
  );

  const youtubeId =
    body.youtubeId !== undefined
      ? (body.youtubeId ? String(body.youtubeId).trim() : null)
      : (existing?.youtubeId ?? null);
  const durationSeconds =
    body.durationSeconds !== undefined && body.durationSeconds !== null && body.durationSeconds !== ''
      ? Math.max(0, Math.round(Number(body.durationSeconds)))
      : (existing?.durationSeconds ?? null);
  const intro = body.intro !== undefined ? String(body.intro ?? '') : (existing?.intro ?? '');
  const lyrics = body.lyrics !== undefined ? String(body.lyrics ?? '') : (existing?.lyrics ?? '');

  assertPublishableSong({
    status: resolved.status,
    youtubeId,
    lyrics,
    intro,
  });

  const input: SongUpsertInput & {
    status: SongStatus;
    publishAt: string | null;
    publishedAt: string | null;
  } = {
    id: body.id ? String(body.id).trim() : (existing?.id ?? slug),
    slug,
    title,
    status: resolved.status,
    publishAt: resolved.publishAt,
    publishedAt: resolved.publishedAt,
    youtubeId,
    durationSeconds: Number.isFinite(durationSeconds as number) ? durationSeconds : null,
    topic: body.topic !== undefined ? String(body.topic ?? '').trim() : (existing?.topic ?? ''),
    ageRange:
      body.ageRange !== undefined
        ? String(body.ageRange ?? '3-5').trim()
        : (existing?.ageRange ?? '3-5'),
    seoTitle:
      body.seoTitle !== undefined ? String(body.seoTitle ?? '').trim() : (existing?.seoTitle ?? ''),
    metaDescription:
      body.metaDescription !== undefined
        ? String(body.metaDescription ?? '').trim()
        : (existing?.metaDescription ?? ''),
    intro,
    lyrics,
    targetVocabulary:
      body.targetVocabulary !== undefined
        ? normalizeStringArray(body.targetVocabulary)
        : (existing?.targetVocabulary ?? []),
    languagePattern:
      body.languagePattern !== undefined
        ? String(body.languagePattern ?? '').trim()
        : (existing?.languagePattern ?? ''),
    actions:
      body.actions !== undefined
        ? normalizeActions(body.actions)
        : (existing?.actions ?? []),
    classroomTips:
      body.classroomTips !== undefined
        ? String(body.classroomTips ?? '')
        : (existing?.classroomTips ?? ''),
    relatedWorksheetSlugs:
      body.relatedWorksheetSlugs !== undefined
        ? normalizeStringArray(body.relatedWorksheetSlugs)
        : (existing?.relatedWorksheetSlugs ?? []),
    relatedListenSlugs:
      body.relatedListenSlugs !== undefined
        ? normalizeStringArray(body.relatedListenSlugs)
        : (existing?.relatedListenSlugs ?? []),
    coverImageUrl:
      body.coverImageUrl !== undefined
        ? (body.coverImageUrl ? String(body.coverImageUrl).trim() : null)
        : (existing?.coverImageUrl ?? null),
  };

  const saved = await dbUpsertSong(input);

  if (saved.status === 'published') {
    revalidateSongs(saved.slug);
    const siteUrl = getSiteUrl();
    void submitIndexNowUrls([
      `${siteUrl}/songs/${saved.slug}`,
      `${siteUrl}/songs`,
    ]);
  }

  return { song: saved, created: !existing };
}
