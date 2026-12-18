import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import type {
  DetailedAnalyticsPayload,
  LiveAnalyticsPayload,
  LiveVisitorSession,
} from '@/components/admin/admin-types';
import type { SiteSettings, Worksheet, WorksheetRequest } from '@/types/worksheet';
import type { SongAction, SongRecord, SongStatus, SongUpsertInput } from '@/types/song';
import type { MiniBookRecord, MiniBookStatus } from '@/types/mini-book';
import { parseVocabularyInput } from '@/lib/lesson-plan-vocabulary';
import type {
  LessonPlanFaq,
  LessonPlanRecord,
  LessonPlanStatus,
  LessonPlanStep,
} from '@/types/lesson-plan';
import type { ThemePackRecord, ThemePackStatus } from '@/types/theme-pack';
import { classifyAiSource } from '@/lib/analytics-server';

let cachedSql: NeonQueryFunction<false, false> | null = null;
let schemaReadyPromise: Promise<void> | null = null;

function getDatabaseUrl(): string {
  return (
    process.env.KINDERESL_DATABASE_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    ''
  );
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getDatabaseUrl());
}

export function getSql(): NeonQueryFunction<false, false> {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error('DATABASE_URL is not configured.');
  }
  if (!cachedSql) {
    cachedSql = neon(url);
  }
  return cachedSql;
}

export async function ensureDatabaseSchema(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS worksheets (
          slug TEXT PRIMARY KEY,
          id TEXT NOT NULL,
          subject TEXT NOT NULL,
          title TEXT NOT NULL,
          data JSONB NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0,
          download_count INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_worksheets_subject ON worksheets (subject)
      `;
      await sql`ALTER TABLE worksheets ADD COLUMN IF NOT EXISTS publish_at TIMESTAMPTZ NULL`;
      await sql`ALTER TABLE worksheets ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ NULL`;
      await sql`
        UPDATE worksheets
        SET published_at = created_at
        WHERE published_at IS NULL AND publish_at IS NULL
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_worksheets_publish_due
        ON worksheets (publish_at)
        WHERE published_at IS NULL
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS site_settings (
          key TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS worksheet_requests (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT,
          role TEXT NOT NULL,
          age_group TEXT NOT NULL,
          subject TEXT NOT NULL,
          topic TEXT NOT NULL,
          details TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'new',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS search_queries (
          query TEXT PRIMARY KEY,
          search_count INTEGER NOT NULL DEFAULT 1,
          zero_result_count INTEGER NOT NULL DEFAULT 0,
          last_searched_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS page_views (
          id BIGSERIAL PRIMARY KEY,
          path TEXT NOT NULL,
          referrer_host TEXT,
          session_id TEXT NOT NULL,
          device_type TEXT NOT NULL DEFAULT 'desktop',
          duration_ms INTEGER NOT NULL DEFAULT 0,
          is_exit BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON page_views (created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_page_views_path ON page_views (path)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_page_views_session ON page_views (session_id, path, created_at DESC)
      `;
      await sql`
        ALTER TABLE page_views
          ADD COLUMN IF NOT EXISTS utm_source TEXT,
          ADD COLUMN IF NOT EXISTS utm_medium TEXT,
          ADD COLUMN IF NOT EXISTS country TEXT,
          ADD COLUMN IF NOT EXISTS browser_family TEXT,
          ADD COLUMN IF NOT EXISTS os_family TEXT,
          ADD COLUMN IF NOT EXISTS is_suspect BOOLEAN NOT NULL DEFAULT FALSE,
          ADD COLUMN IF NOT EXISTS is_internal BOOLEAN NOT NULL DEFAULT FALSE
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS newsletter_subscribers (
          email TEXT PRIMARY KEY,
          role TEXT NOT NULL DEFAULT 'teacher',
          source TEXT NOT NULL DEFAULT 'homepage',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS tool_downloads (
          slug TEXT PRIMARY KEY,
          download_count INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS active_sessions (
          session_id TEXT PRIMARY KEY,
          current_path TEXT NOT NULL,
          entry_path TEXT NOT NULL,
          page_count INTEGER NOT NULL DEFAULT 1,
          device_type TEXT NOT NULL DEFAULT 'desktop',
          source TEXT NOT NULL DEFAULT 'Direct',
          country TEXT,
          city TEXT,
          is_online BOOLEAN NOT NULL DEFAULT TRUE,
          started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_active_sessions_last_seen ON active_sessions (last_seen_at DESC)
      `;
      await sql`
        ALTER TABLE active_sessions
          ADD COLUMN IF NOT EXISTS browser_family TEXT,
          ADD COLUMN IF NOT EXISTS os_family TEXT,
          ADD COLUMN IF NOT EXISTS is_suspect BOOLEAN NOT NULL DEFAULT FALSE,
          ADD COLUMN IF NOT EXISTS is_internal BOOLEAN NOT NULL DEFAULT FALSE
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS interaction_events (
          id BIGSERIAL PRIMARY KEY,
          category TEXT NOT NULL,
          action TEXT NOT NULL,
          target TEXT NOT NULL,
          meta_json JSONB,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_interaction_events_cat_created ON interaction_events (category, created_at DESC)
      `;
      await sql`
        ALTER TABLE interaction_events
          ADD COLUMN IF NOT EXISTS is_suspect BOOLEAN NOT NULL DEFAULT FALSE,
          ADD COLUMN IF NOT EXISTS is_internal BOOLEAN NOT NULL DEFAULT FALSE,
          ADD COLUMN IF NOT EXISTS session_id TEXT
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_interaction_events_session ON interaction_events (session_id, created_at ASC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS download_events (
          id BIGSERIAL PRIMARY KEY,
          slug TEXT NOT NULL,
          paper TEXT NOT NULL DEFAULT 'letter',
          variant TEXT NOT NULL DEFAULT 'bw',
          source TEXT NOT NULL DEFAULT 'page',
          country TEXT,
          session_id TEXT,
          is_direct_cdn BOOLEAN NOT NULL DEFAULT FALSE,
          is_suspect BOOLEAN NOT NULL DEFAULT FALSE,
          is_internal BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        ALTER TABLE download_events
          ADD COLUMN IF NOT EXISTS session_id TEXT
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_download_events_created ON download_events (created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_download_events_slug ON download_events (slug)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_download_events_session ON download_events (session_id, created_at ASC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS sunday_packs (
          id BIGSERIAL PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          subtitle TEXT,
          description TEXT NOT NULL,
          intro TEXT,
          thank_you_note TEXT,
          theme TEXT,
          pdf_url TEXT NOT NULL,
          pdf_url_a4 TEXT,
          cover_image_url TEXT,
          items JSONB NOT NULL DEFAULT '[]'::jsonb,
          pages INTEGER NOT NULL DEFAULT 1,
          ages TEXT NOT NULL DEFAULT 'Ages 3–6',
          publish_at TIMESTAMPTZ NOT NULL,
          send_at TIMESTAMPTZ,
          sent_at TIMESTAMPTZ,
          sending_started_at TIMESTAMPTZ,
          status TEXT NOT NULL DEFAULT 'scheduled',
          emailed_at TIMESTAMPTZ,
          email_sent_count INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        ALTER TABLE sunday_packs
          ADD COLUMN IF NOT EXISTS items JSONB NOT NULL DEFAULT '[]'::jsonb,
          ADD COLUMN IF NOT EXISTS intro TEXT,
          ADD COLUMN IF NOT EXISTS thank_you_note TEXT,
          ADD COLUMN IF NOT EXISTS pdf_url_a4 TEXT,
          ADD COLUMN IF NOT EXISTS send_at TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS sent_at TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS sending_started_at TIMESTAMPTZ
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_sunday_packs_publish_at ON sunday_packs (publish_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS email_campaigns (
          id BIGSERIAL PRIMARY KEY,
          mode TEXT NOT NULL,
          subject TEXT NOT NULL,
          recipient_count INTEGER NOT NULL DEFAULT 0,
          sent_count INTEGER NOT NULL DEFAULT 0,
          failed_count INTEGER NOT NULL DEFAULT 0,
          pack_slug TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS site_feedback (
          id BIGSERIAL PRIMARY KEY,
          message TEXT NOT NULL,
          email TEXT,
          page_path TEXT,
          page_context TEXT,
          status TEXT NOT NULL DEFAULT 'unresolved',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`CREATE INDEX IF NOT EXISTS idx_site_feedback_created_at ON site_feedback (created_at DESC)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_site_feedback_status ON site_feedback (status, created_at DESC)`;

      await sql`
        CREATE TABLE IF NOT EXISTS songs (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'draft',
          publish_at TIMESTAMPTZ NULL,
          published_at TIMESTAMPTZ NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          youtube_id TEXT NULL,
          duration_seconds INTEGER NULL,
          topic TEXT NOT NULL DEFAULT '',
          age_range TEXT NOT NULL DEFAULT '3-5',
          seo_title TEXT NOT NULL DEFAULT '',
          meta_description TEXT NOT NULL DEFAULT '',
          intro TEXT NOT NULL DEFAULT '',
          lyrics TEXT NOT NULL DEFAULT '',
          target_vocabulary JSONB NOT NULL DEFAULT '[]'::jsonb,
          language_pattern TEXT NOT NULL DEFAULT '',
          actions JSONB NOT NULL DEFAULT '[]'::jsonb,
          classroom_tips TEXT NOT NULL DEFAULT '',
          related_worksheet_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
          related_listen_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
          cover_image_url TEXT NULL
        )
      `;
      await sql`CREATE INDEX IF NOT EXISTS idx_songs_status ON songs (status, published_at DESC)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_songs_publish_at ON songs (publish_at) WHERE published_at IS NULL`;

      await sql`
        CREATE TABLE IF NOT EXISTS mini_books (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          seo_title TEXT NOT NULL DEFAULT '',
          meta_description TEXT NOT NULL DEFAULT '',
          intro TEXT NOT NULL DEFAULT '',
          how_to_use TEXT NOT NULL DEFAULT '',
          theme TEXT NOT NULL DEFAULT '',
          age_range TEXT NOT NULL DEFAULT '3-6',
          vocabulary JSONB NOT NULL DEFAULT '[]'::jsonb,
          page_texts JSONB NOT NULL DEFAULT '[]'::jsonb,
          pdf_url TEXT NOT NULL DEFAULT '',
          pdf_url_a4 TEXT NULL,
          big_book_pdf_url TEXT NULL,
          preview_image TEXT NULL,
          cover_image TEXT NULL,
          pinterest_pin TEXT NULL,
          related_song_slug TEXT NULL,
          related_worksheet_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
          status TEXT NOT NULL DEFAULT 'draft',
          publish_at TIMESTAMPTZ NULL,
          published_at TIMESTAMPTZ NULL,
          download_count INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        ALTER TABLE mini_books
          ADD COLUMN IF NOT EXISTS color_pdf_url TEXT NULL,
          ADD COLUMN IF NOT EXISTS color_pdf_url_a4 TEXT NULL,
          ADD COLUMN IF NOT EXISTS color_big_book_pdf_url TEXT NULL
      `;
      await sql`CREATE INDEX IF NOT EXISTS idx_mini_books_status ON mini_books (status, published_at DESC)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_mini_books_publish_at ON mini_books (publish_at) WHERE published_at IS NULL`;
      await sql`CREATE INDEX IF NOT EXISTS idx_mini_books_song ON mini_books (related_song_slug)`;

      await sql`
        CREATE TABLE IF NOT EXISTS lesson_plans (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          seo_title TEXT NOT NULL DEFAULT '',
          meta_description TEXT NOT NULL DEFAULT '',
          summary TEXT NOT NULL DEFAULT '',
          theme TEXT NOT NULL DEFAULT '',
          age_range TEXT NOT NULL DEFAULT '3–6',
          duration_minutes INTEGER NOT NULL DEFAULT 30,
          level TEXT NOT NULL DEFAULT 'Beginner',
          prep_time TEXT NOT NULL DEFAULT '5 min',
          objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
          vocabulary JSONB NOT NULL DEFAULT '[]'::jsonb,
          sentence_frames JSONB NOT NULL DEFAULT '[]'::jsonb,
          materials JSONB NOT NULL DEFAULT '[]'::jsonb,
          steps JSONB NOT NULL DEFAULT '[]'::jsonb,
          teacher_tips TEXT NOT NULL DEFAULT '',
          differentiation TEXT NULL,
          faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
          pdf_url TEXT NULL,
          pdf_url_a4 TEXT NULL,
          cover_image TEXT NULL,
          preview_image TEXT NULL,
          pinterest_pin TEXT NULL,
          related_song_slug TEXT NULL,
          related_mini_book_slug TEXT NULL,
          related_worksheet_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
          related_tool_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
          status TEXT NOT NULL DEFAULT 'draft',
          publish_at TIMESTAMPTZ NULL,
          published_at TIMESTAMPTZ NULL,
          download_count INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`CREATE INDEX IF NOT EXISTS idx_lesson_plans_status ON lesson_plans (status, published_at DESC)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_lesson_plans_publish_at ON lesson_plans (publish_at) WHERE published_at IS NULL`;
      await sql`CREATE INDEX IF NOT EXISTS idx_lesson_plans_song ON lesson_plans (related_song_slug)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_lesson_plans_mini_book ON lesson_plans (related_mini_book_slug)`;

      await sql`
        CREATE TABLE IF NOT EXISTS theme_packs (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          seo_title TEXT NOT NULL DEFAULT '',
          meta_description TEXT NOT NULL DEFAULT '',
          summary TEXT NOT NULL DEFAULT '',
          theme TEXT NOT NULL DEFAULT '',
          age_range TEXT NOT NULL DEFAULT '3–6',
          level TEXT NOT NULL DEFAULT 'Beginner',
          duration_label TEXT NOT NULL DEFAULT '1 Week / 5 Lessons',
          prep_time TEXT NOT NULL DEFAULT '5 min',
          what_is_inside JSONB NOT NULL DEFAULT '[]'::jsonb,
          how_to_use TEXT NOT NULL DEFAULT '',
          vocabulary JSONB NOT NULL DEFAULT '[]'::jsonb,
          teacher_tips TEXT NOT NULL DEFAULT '',
          faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
          related_lesson_plan_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
          related_worksheet_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
          related_mini_book_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
          related_song_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
          related_tool_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
          related_game_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
          related_listen_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
          pack_pdf_url TEXT NULL,
          pack_pdf_a4_url TEXT NULL,
          cover_image_url TEXT NULL,
          preview_image_url TEXT NULL,
          pinterest_pin_url TEXT NULL,
          is_all_free BOOLEAN NOT NULL DEFAULT TRUE,
          status TEXT NOT NULL DEFAULT 'draft',
          publish_at TIMESTAMPTZ NULL,
          published_at TIMESTAMPTZ NULL,
          download_count INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`CREATE INDEX IF NOT EXISTS idx_theme_packs_status ON theme_packs (status, published_at DESC)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_theme_packs_publish_at ON theme_packs (publish_at) WHERE published_at IS NULL`;
      await sql`
        ALTER TABLE theme_packs
          ADD COLUMN IF NOT EXISTS pdf_page_count INTEGER NULL,
          ADD COLUMN IF NOT EXISTS bundled_worksheet_count INTEGER NULL,
          ADD COLUMN IF NOT EXISTS bundled_worksheet_slugs JSONB NOT NULL DEFAULT '[]'::jsonb
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

export async function dbListWorksheets(): Promise<
  Array<Worksheet & { downloadCount?: number; viewCount?: number }>
> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT
      w.data,
      w.download_count,
      w.created_at,
      w.updated_at,
      w.publish_at,
      w.published_at,
      COALESCE(pv.views, 0)::int AS view_count
    FROM worksheets w
    LEFT JOIN (
      SELECT path, COUNT(*)::int AS views
      FROM page_views
      WHERE path LIKE '/worksheets/%'
      GROUP BY path
    ) pv ON pv.path = '/worksheets/' || w.slug
    ORDER BY w.published_at DESC NULLS LAST, w.sort_order ASC, w.created_at DESC
  `;
  return rows.map((row) => ({
    ...(row.data as Worksheet),
    downloadCount: Number(row.download_count || 0),
    viewCount: Number(row.view_count || 0),
    createdAt: row.created_at ? new Date(row.created_at as string | Date).toISOString() : undefined,
    updatedAt: row.updated_at ? new Date(row.updated_at as string | Date).toISOString() : undefined,
    publishAt: row.publish_at ? new Date(row.publish_at as string | Date).toISOString() : null,
    publishedAt: row.published_at ? new Date(row.published_at as string | Date).toISOString() : null,
    publishStatus: row.published_at ? 'published' : 'scheduled',
  }));
}

export async function dbListWorksheetsPublic(): Promise<Worksheet[]> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT
      data,
      publish_at,
      published_at
    FROM worksheets
    ORDER BY published_at DESC NULLS LAST, sort_order ASC, created_at DESC
  `;
  return rows.map((row) => ({
    ...(row.data as Worksheet),
    publishAt: row.publish_at ? new Date(row.publish_at as string | Date).toISOString() : null,
    publishedAt: row.published_at ? new Date(row.published_at as string | Date).toISOString() : null,
    publishStatus: row.published_at ? 'published' : 'scheduled',
  }));
}

export async function dbGetWorksheetBySlug(slug: string): Promise<Worksheet | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT data, updated_at, publish_at, published_at
    FROM worksheets
    WHERE slug = ${slug}
    LIMIT 1
  `;
  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    ...(row.data as Worksheet),
    updatedAt: row.updated_at ? new Date(row.updated_at as string | Date).toISOString() : undefined,
    publishAt: row.publish_at ? new Date(row.publish_at as string | Date).toISOString() : null,
    publishedAt: row.published_at ? new Date(row.published_at as string | Date).toISOString() : null,
    publishStatus: row.published_at ? 'published' : 'scheduled',
  };
}

export async function dbUpsertWorksheet(
  ws: Worksheet,
  isNew: boolean,
  explicitSortOrder?: number,
  scheduleOpts?: { publishAt?: string | null; publishedAt?: string | null }
): Promise<void> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const payload = JSON.stringify(ws);
  const hasScheduleOpts = scheduleOpts !== undefined;
  const publishAtVal = scheduleOpts?.publishAt ?? null;
  const publishedAtVal =
    scheduleOpts?.publishedAt !== undefined
      ? scheduleOpts.publishedAt
      : isNew
      ? new Date().toISOString()
      : null;

  if (isNew) {
    let order = explicitSortOrder;
    if (order === undefined) {
      const minRows = await sql`SELECT COALESCE(MIN(sort_order), 1) - 1 AS next_order FROM worksheets`;
      order = Number(minRows[0]?.next_order ?? 0);
    }
    await sql`
      INSERT INTO worksheets (slug, id, subject, title, data, sort_order, publish_at, published_at, updated_at)
      VALUES (
        ${ws.slug},
        ${ws.id},
        ${ws.subject},
        ${ws.title},
        ${payload}::jsonb,
        ${order},
        ${publishAtVal}::timestamptz,
        ${publishedAtVal}::timestamptz,
        NOW()
      )
      ON CONFLICT (slug) DO UPDATE SET
        id = EXCLUDED.id,
        subject = EXCLUDED.subject,
        title = EXCLUDED.title,
        data = EXCLUDED.data,
        publish_at = CASE WHEN ${hasScheduleOpts} THEN EXCLUDED.publish_at ELSE worksheets.publish_at END,
        published_at = CASE WHEN ${hasScheduleOpts} THEN EXCLUDED.published_at ELSE worksheets.published_at END,
        updated_at = NOW()
    `;
  } else if (hasScheduleOpts) {
    await sql`
      UPDATE worksheets
      SET
        id = ${ws.id},
        subject = ${ws.subject},
        title = ${ws.title},
        data = ${payload}::jsonb,
        publish_at = ${publishAtVal}::timestamptz,
        published_at = ${publishedAtVal}::timestamptz,
        updated_at = NOW()
      WHERE slug = ${ws.slug}
    `;
  } else {
    await sql`
      UPDATE worksheets
      SET
        id = ${ws.id},
        subject = ${ws.subject},
        title = ${ws.title},
        data = ${payload}::jsonb,
        updated_at = NOW()
      WHERE slug = ${ws.slug}
    `;
  }
}

export async function dbListDueWorksheets(): Promise<
  Array<{ slug: string; subject: string; topics: string[] }>
> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT slug, subject, data
    FROM worksheets
    WHERE published_at IS NULL
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
    ORDER BY publish_at ASC
  `;
  return rows.map((r) => {
    const data = (r.data || {}) as Partial<Worksheet>;
    return {
      slug: String(r.slug),
      subject: String(r.subject),
      topics: Array.isArray(data.topics) ? data.topics.map(String) : [],
    };
  });
}

export async function dbPublishWorksheetIfDue(slug: string): Promise<Worksheet | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE worksheets
    SET published_at = NOW(), updated_at = NOW()
    WHERE slug = ${slug}
      AND published_at IS NULL
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
    RETURNING data, publish_at, published_at, updated_at
  `;
  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    ...(row.data as Worksheet),
    updatedAt: row.updated_at ? new Date(row.updated_at as string | Date).toISOString() : undefined,
    publishAt: row.publish_at ? new Date(row.publish_at as string | Date).toISOString() : null,
    publishedAt: row.published_at ? new Date(row.published_at as string | Date).toISOString() : null,
    publishStatus: 'published',
  };
}

export async function dbDeleteWorksheet(slug: string): Promise<Worksheet | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM worksheets
    WHERE slug = ${slug}
    RETURNING data
  `;
  if (rows.length === 0) return null;
  return rows[0].data as Worksheet;
}

export async function dbGetSiteSettings(): Promise<SiteSettings | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT data
    FROM site_settings
    WHERE key = 'default'
    LIMIT 1
  `;
  if (rows.length === 0) return null;
  return rows[0].data as SiteSettings;
}

export async function dbSaveSiteSettings(settings: SiteSettings): Promise<void> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const payload = JSON.stringify(settings);
  await sql`
    INSERT INTO site_settings (key, data, updated_at)
    VALUES ('default', ${payload}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE SET
      data = EXCLUDED.data,
      updated_at = NOW()
  `;
}

export async function dbListRequests(): Promise<WorksheetRequest[]> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, name, email, role, age_group, subject, topic, details, status, created_at
    FROM worksheet_requests
    ORDER BY created_at DESC
    LIMIT 200
  `;
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    ...(r.email ? { email: String(r.email) } : {}),
    role: String(r.role),
    ageGroup: String(r.age_group),
    subject: String(r.subject),
    topic: String(r.topic),
    details: String(r.details),
    status: (r.status as WorksheetRequest['status']) || 'new',
    createdAt:
      r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
  }));
}

export async function dbInsertRequest(req: WorksheetRequest): Promise<void> {
  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    INSERT INTO worksheet_requests (id, name, email, role, age_group, subject, topic, details, status, created_at)
    VALUES (
      ${req.id},
      ${req.name},
      ${req.email || null},
      ${req.role},
      ${req.ageGroup},
      ${req.subject},
      ${req.topic},
      ${req.details},
      ${req.status},
      ${req.createdAt}::timestamptz
    )
    ON CONFLICT (id) DO NOTHING
  `;
}

export async function dbUpdateRequestStatus(
  id: string,
  status: WorksheetRequest['status']
): Promise<boolean> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE worksheet_requests
    SET status = ${status}
    WHERE id = ${id}
    RETURNING id
  `;
  return rows.length > 0;
}

export async function dbDeleteRequest(id: string): Promise<boolean> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM worksheet_requests
    WHERE id = ${id}
    RETURNING id
  `;
  return rows.length > 0;
}

export async function dbIncrementDownload(slug: string): Promise<void> {
  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    UPDATE worksheets
    SET download_count = download_count + 1
    WHERE slug = ${slug}
  `;
}

export async function dbRecordDownloadEvent(input: {
  slug: string;
  paper?: string | null;
  variant?: string | null;
  source?: string | null;
  country?: string | null;
  sessionId?: string | null;
  isDirectCdn?: boolean;
  isSuspect?: boolean;
  isInternal?: boolean;
}): Promise<void> {
  const cleanSlug = input.slug.trim().toLowerCase().slice(0, 120);
  if (!cleanSlug) return;
  const cleanPaper = input.paper === 'a4' ? 'a4' : 'letter';
  const cleanVariant = input.variant === 'color' ? 'color' : 'bw';
  const cleanSource = (input.source || 'page').trim().toLowerCase().slice(0, 32) || 'page';
  const cleanCountry = input.country ? input.country.trim().toUpperCase().slice(0, 8) || null : null;
  const cleanSessionId = input.sessionId ? input.sessionId.trim().slice(0, 64) || null : null;
  const isDirectCdn = Boolean(input.isDirectCdn);
  const isSuspect = Boolean(input.isSuspect);
  const isInternal = Boolean(input.isInternal);

  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    INSERT INTO download_events (
      slug, paper, variant, source, country, session_id, is_direct_cdn, is_suspect, is_internal, created_at
    )
    VALUES (
      ${cleanSlug}, ${cleanPaper}, ${cleanVariant}, ${cleanSource}, ${cleanCountry}, ${cleanSessionId},
      ${isDirectCdn}, ${isSuspect}, ${isInternal}, NOW()
    )
  `;
}

export async function dbIncrementToolDownload(slug: string): Promise<void> {
  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    INSERT INTO tool_downloads (slug, download_count, updated_at)
    VALUES (${slug}, 1, NOW())
    ON CONFLICT (slug) DO UPDATE SET
      download_count = tool_downloads.download_count + 1,
      updated_at = NOW()
  `;
}

export async function dbRecordSearch(query: string, resultCount: number): Promise<void> {
  const clean = query.trim().toLowerCase().slice(0, 120);
  if (clean.length < 2) return;
  await ensureDatabaseSchema();
  const sql = getSql();
  const isZero = resultCount <= 0 ? 1 : 0;
  await sql`
    INSERT INTO search_queries (query, search_count, zero_result_count, last_searched_at)
    VALUES (${clean}, 1, ${isZero}, NOW())
    ON CONFLICT (query) DO UPDATE SET
      search_count = search_queries.search_count + 1,
      zero_result_count = search_queries.zero_result_count + ${isZero},
      last_searched_at = NOW()
  `;
}

export async function dbRecordPageView(input: {
  path: string;
  referrerHost: string | null;
  sessionId: string;
  deviceType: 'mobile' | 'desktop';
  utmSource?: string | null;
  utmMedium?: string | null;
  country?: string | null;
  browserFamily?: string | null;
  osFamily?: string | null;
  isSuspect?: boolean;
  isInternal?: boolean;
}): Promise<void> {
  const cleanPath = input.path.trim().slice(0, 200) || '/';
  const cleanSession = input.sessionId.trim().slice(0, 64);
  if (!cleanSession) return;
  const cleanReferrer = input.referrerHost
    ? input.referrerHost.trim().toLowerCase().slice(0, 120) || null
    : null;
  const device = input.deviceType === 'mobile' ? 'mobile' : 'desktop';
  const cleanUtmSource = input.utmSource
    ? input.utmSource.trim().toLowerCase().slice(0, 60) || null
    : null;
  const cleanUtmMedium = input.utmMedium
    ? input.utmMedium.trim().toLowerCase().slice(0, 60) || null
    : null;
  const cleanCountry = input.country
    ? input.country.trim().toUpperCase().slice(0, 8) || null
    : null;
  const cleanBrowser = input.browserFamily ? input.browserFamily.trim().slice(0, 24) || null : null;
  const cleanOs = input.osFamily ? input.osFamily.trim().slice(0, 24) || null : null;
  const isSuspect = Boolean(input.isSuspect);
  const isInternal = Boolean(input.isInternal);

  await ensureDatabaseSchema();
  const sql = getSql();

  const existingRows = await sql`
    SELECT COUNT(*)::int AS cnt
    FROM page_views
    WHERE session_id = ${cleanSession}
  `;
  const existingCount = Number(existingRows[0]?.cnt ?? 0);
  const finalSuspect = existingCount > 0 ? false : isSuspect;

  await sql`
    INSERT INTO page_views (
      path, referrer_host, session_id, device_type, utm_source, utm_medium, country,
      browser_family, os_family, is_suspect, is_internal
    )
    VALUES (
      ${cleanPath}, ${cleanReferrer}, ${cleanSession}, ${device},
      ${cleanUtmSource}, ${cleanUtmMedium}, ${cleanCountry},
      ${cleanBrowser}, ${cleanOs}, ${finalSuspect}, ${isInternal}
    )
  `;

  if (existingCount > 0 || !finalSuspect) {
    await sql`
      UPDATE page_views
      SET is_suspect = FALSE
      WHERE session_id = ${cleanSession}
        AND is_suspect = TRUE
    `;
  }
}

export async function dbRecordPageExit(input: {
  path: string;
  sessionId: string;
  durationMs: number;
}): Promise<void> {
  const cleanPath = input.path.trim().slice(0, 200);
  const cleanSession = input.sessionId.trim().slice(0, 64);
  if (!cleanPath || !cleanSession) return;
  const clampedMs = Math.max(0, Math.min(1800000, Math.round(Number(input.durationMs) || 0)));

  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    UPDATE page_views
    SET
      duration_ms = GREATEST(duration_ms, ${clampedMs}),
      is_exit = TRUE,
      is_suspect = CASE WHEN ${clampedMs} > 2000 THEN FALSE ELSE is_suspect END
    WHERE id = (
      SELECT id
      FROM page_views
      WHERE session_id = ${cleanSession}
        AND path = ${cleanPath}
        AND created_at >= NOW() - INTERVAL '6 hours'
      ORDER BY created_at DESC
      LIMIT 1
    )
  `;

  if (clampedMs > 2000) {
    await sql`
      UPDATE page_views
      SET is_suspect = FALSE
      WHERE session_id = ${cleanSession}
        AND is_suspect = TRUE
    `;
    await sql`
      UPDATE active_sessions
      SET is_suspect = FALSE
      WHERE session_id = ${cleanSession}
        AND is_suspect = TRUE
    `;
  }
}

export async function dbGetAnalyticsSummary(): Promise<{
  totalDownloads: number;
  worksheetDownloads: number;
  toolDownloads: number;
  topDownloaded: Array<{ slug: string; title: string; subject: string; downloads: number }>;
  topToolDownloads: Array<{ slug: string; downloads: number }>;
  topSearches: Array<{ query: string; count: number; zeroResults: number }>;
  traffic: {
    totalPageViews: number;
    todayPageViews: number;
    uniqueSessions30d: number;
    todaySessions: number;
    avgDurationSec: number;
    dailyVisits: Array<{ date: string; views: number; sessions: number }>;
    topPages: Array<{ path: string; views: number; exits: number; avgDurationSec: number }>;
    topReferrers: Array<{ source: string; views: number }>;
  };
}> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const [
    sumRows,
    topWsRows,
    toolSumRows,
    toolTopRows,
    searchRows,
    trafficAggRows,
    dailyRows,
    topPageRows,
    referrerRows,
  ] = await Promise.all([
    sql`SELECT COALESCE(SUM(download_count), 0) AS total_downloads FROM worksheets`,
    sql`
      SELECT slug, title, subject, download_count
      FROM worksheets
      WHERE download_count > 0
      ORDER BY download_count DESC, updated_at DESC
      LIMIT 6
    `,
    sql`SELECT COALESCE(SUM(download_count), 0)::int AS tool_downloads FROM tool_downloads`,
    sql`
      SELECT slug, download_count
      FROM tool_downloads
      WHERE download_count > 0
      ORDER BY download_count DESC, updated_at DESC
      LIMIT 13
    `,
    sql`
      SELECT query, search_count, zero_result_count
      FROM search_queries
      ORDER BY last_searched_at DESC, search_count DESC
      LIMIT 10
    `,
    sql`
      SELECT
        COUNT(*)::int AS total_views,
        COUNT(*) FILTER (WHERE created_at >= DATE_TRUNC('day', NOW()))::int AS today_views,
        COUNT(DISTINCT session_id) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days')::int AS sessions_30d,
        COUNT(DISTINCT session_id) FILTER (WHERE created_at >= DATE_TRUNC('day', NOW()))::int AS today_sessions,
        COALESCE(ROUND(AVG(duration_ms) FILTER (WHERE duration_ms > 0 AND created_at >= NOW() - INTERVAL '30 days') / 1000.0), 0)::int AS avg_duration_sec
      FROM page_views
    `,
    sql`
      SELECT
        TO_CHAR(DATE_TRUNC('day', created_at), 'YYYY-MM-DD') AS day,
        COUNT(*)::int AS views,
        COUNT(DISTINCT session_id)::int AS sessions
      FROM page_views
      WHERE created_at >= DATE_TRUNC('day', NOW()) - INTERVAL '6 days'
      GROUP BY DATE_TRUNC('day', created_at)
      ORDER BY DATE_TRUNC('day', created_at) ASC
    `,
    sql`
      SELECT
        path,
        COUNT(*)::int AS views,
        COUNT(*) FILTER (WHERE is_exit = TRUE)::int AS exits,
        COALESCE(ROUND(AVG(duration_ms) FILTER (WHERE duration_ms > 0) / 1000.0), 0)::int AS avg_duration_sec
      FROM page_views
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY path
      ORDER BY views DESC, path ASC
      LIMIT 8
    `,
    sql`
      SELECT
        COALESCE(NULLIF(referrer_host, ''), 'Doğrudan Giriş') AS source,
        COUNT(*)::int AS views
      FROM page_views
      WHERE created_at >= NOW() - INTERVAL '30 days'
      GROUP BY COALESCE(NULLIF(referrer_host, ''), 'Doğrudan Giriş')
      ORDER BY views DESC, source ASC
      LIMIT 6
    `,
  ]);

  const tAgg = trafficAggRows[0] || {};
  const worksheetDownloads = Number(sumRows[0]?.total_downloads ?? 0);
  const toolDownloads = Number(toolSumRows[0]?.tool_downloads ?? 0);

  return {
    totalDownloads: worksheetDownloads + toolDownloads,
    worksheetDownloads,
    toolDownloads,
    topDownloaded: topWsRows.map((r) => ({
      slug: String(r.slug),
      title: String(r.title),
      subject: String(r.subject),
      downloads: Number(r.download_count || 0),
    })),
    topToolDownloads: toolTopRows.map((r) => ({
      slug: String(r.slug),
      downloads: Number(r.download_count || 0),
    })),
    topSearches: searchRows.map((r) => ({
      query: String(r.query),
      count: Number(r.search_count || 0),
      zeroResults: Number(r.zero_result_count || 0),
    })),
    traffic: {
      totalPageViews: Number(tAgg.total_views ?? 0),
      todayPageViews: Number(tAgg.today_views ?? 0),
      uniqueSessions30d: Number(tAgg.sessions_30d ?? 0),
      todaySessions: Number(tAgg.today_sessions ?? 0),
      avgDurationSec: Number(tAgg.avg_duration_sec ?? 0),
      dailyVisits: dailyRows.map((r) => ({
        date: String(r.day),
        views: Number(r.views || 0),
        sessions: Number(r.sessions || 0),
      })),
      topPages: topPageRows.map((r) => ({
        path: String(r.path),
        views: Number(r.views || 0),
        exits: Number(r.exits || 0),
        avgDurationSec: Number(r.avg_duration_sec || 0),
      })),
      topReferrers: referrerRows.map((r) => ({
        source: String(r.source),
        views: Number(r.views || 0),
      })),
    },
  };
}

export async function dbUpsertSubscriber(input: {
  email: string;
  role: string;
  source: string;
}): Promise<{ alreadySubscribed: boolean }> {
  const cleanEmail = input.email.trim().toLowerCase().slice(0, 160);
  const cleanRole = input.role.trim().toLowerCase().slice(0, 40) || 'teacher';
  const cleanSource = input.source.trim().toLowerCase().slice(0, 40) || 'homepage';

  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO newsletter_subscribers (email, role, source)
    VALUES (${cleanEmail}, ${cleanRole}, ${cleanSource})
    ON CONFLICT (email) DO UPDATE SET
      role = EXCLUDED.role,
      source = EXCLUDED.source
    RETURNING (xmax <> 0) AS already_subscribed
  `;
  return { alreadySubscribed: Boolean(rows[0]?.already_subscribed) };
}

export async function dbListSubscribers(): Promise<
  Array<{ email: string; role: string; source: string; createdAt: string }>
> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT email, role, source, created_at
    FROM newsletter_subscribers
    ORDER BY created_at DESC
    LIMIT 500
  `;
  return rows.map((r) => ({
    email: String(r.email),
    role: String(r.role),
    source: String(r.source),
    createdAt:
      r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
  }));
}

export async function dbCountSubscribers(): Promise<number> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`SELECT COUNT(*)::int AS total FROM newsletter_subscribers`;
  return Number(rows[0]?.total ?? 0);
}

export async function dbDeleteSubscriber(email: string): Promise<boolean> {
  const cleanEmail = email.trim().toLowerCase().slice(0, 160);
  if (!cleanEmail) return false;
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM newsletter_subscribers
    WHERE email = ${cleanEmail}
    RETURNING email
  `;
  return rows.length > 0;
}

export async function dbDeleteUserDataByEmail(email: string): Promise<{
  subscriberRemoved: boolean;
  requestsRemoved: number;
}> {
  const cleanEmail = email.trim().toLowerCase().slice(0, 160);
  if (!cleanEmail) return { subscriberRemoved: false, requestsRemoved: 0 };
  await ensureDatabaseSchema();
  const sql = getSql();
  const subRows = await sql`
    DELETE FROM newsletter_subscribers
    WHERE email = ${cleanEmail}
    RETURNING email
  `;
  const reqRows = await sql`
    DELETE FROM worksheet_requests
    WHERE LOWER(email) = ${cleanEmail}
    RETURNING id
  `;
  return {
    subscriberRemoved: subRows.length > 0,
    requestsRemoved: reqRows.length,
  };
}

const SECTION_LABELS: Record<string, string> = {
  home: 'Ana Sayfa',
  tools: 'Öğretmen Araçları',
  worksheets: 'Çalışma Kağıtları',
  listen: 'QR & Sesli Kartlar',
  games: 'Sınıf Oyunları',
  clipart: 'Çizim Kütüphanesi',
  blog: 'Blog & Rehberler',
  other: 'Diğer Sayfalar',
};

export async function dbRecordInteraction(input: {
  category: 'listen' | 'game' | 'song' | 'minibook' | 'lesson_plan' | 'theme_pack' | 'download_cta' | 'classes' | 'whats_new' | 'tool_download';
  action: string;
  target: string;
  meta?: Record<string, unknown> | null;
  sessionId?: string | null;
  isSuspect?: boolean;
  isInternal?: boolean;
}): Promise<void> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const cleanAction = input.action.trim().toLowerCase().slice(0, 48);
  const cleanTarget = input.target.trim().slice(0, 140) || '_unknown';
  const metaJson = input.meta ? JSON.stringify(input.meta) : null;
  const cleanSessionId = input.sessionId ? input.sessionId.trim().slice(0, 64) || null : null;
  const isSuspect = Boolean(input.isSuspect);
  const isInternal = Boolean(input.isInternal);
  await sql`
    INSERT INTO interaction_events (category, action, target, meta_json, session_id, is_suspect, is_internal, created_at)
    VALUES (${input.category}, ${cleanAction}, ${cleanTarget}, ${metaJson}::jsonb, ${cleanSessionId}, ${isSuspect}, ${isInternal}, NOW())
  `;
}

type RecentSessionItem = DetailedAnalyticsPayload['recentSessions'][number];

function resolveAnalyticsWindow(
  days: number,
  options: {
    hideSuspect?: boolean;
    showInternal?: boolean;
    date?: string;
    tzOffset?: number;
    since?: string;
  } = {}
) {
  const hideSuspect = options.hideSuspect !== false;
  const showInternal = options.showInternal === true;
  const rawSince = options.since?.trim();
  const parsedSinceMs = rawSince ? Date.parse(rawSince) : NaN;
  const isValidSince = Number.isFinite(parsedSinceMs);
  const rawDate = options.date?.trim();
  const isValidDate = !isValidSince && Boolean(rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate));
  const tzOffsetMin = Number.isFinite(options.tzOffset) ? Number(options.tzOffset) : 0;
  const safeDays =
    isValidSince || isValidDate ? 1 : days === 0 ? 0 : Math.min(Math.max(Math.floor(days) || 30, 1), 365);

  let sinceIso: string;
  let untilIso = '2100-01-01T00:00:00.000Z';

  if (isValidSince) {
    sinceIso = new Date(parsedSinceMs).toISOString();
  } else if (isValidDate && rawDate) {
    const [y, m, d] = rawDate.split('-').map(Number);
    const startUtcMs = Date.UTC(y, m - 1, d, 0, 0, 0) + tzOffsetMin * 60_000;
    sinceIso = new Date(startUtcMs).toISOString();
    untilIso = new Date(startUtcMs + 86_400_000).toISOString();
  } else if (safeDays === 1) {
    const localNowMs = Date.now() - tzOffsetMin * 60_000;
    const localDate = new Date(localNowMs);
    const startUtcMs =
      Date.UTC(localDate.getUTCFullYear(), localDate.getUTCMonth(), localDate.getUTCDate(), 0, 0, 0) +
      tzOffsetMin * 60_000;
    sinceIso = new Date(startUtcMs).toISOString();
    untilIso = new Date(startUtcMs + 86_400_000).toISOString();
  } else {
    sinceIso =
      safeDays === 0
        ? '1970-01-01T00:00:00.000Z'
        : new Date(Date.now() - safeDays * 86_400_000).toISOString();
  }

  return {
    hideSuspect,
    showInternal,
    isValidSince,
    isValidDate,
    rawDate,
    tzOffsetMin,
    safeDays,
    sinceIso,
    untilIso,
  };
}

async function enrichSessionRowsWithDownloads(
  sql: ReturnType<typeof getSql>,
  sessionRows: Array<Record<string, unknown>>
): Promise<RecentSessionItem[]> {
  const sessionIds = sessionRows.map((r) => String(r.session_id));
  const dlCountMap = new Map<string, number>();

  if (sessionIds.length > 0) {
    const [exactDlCounts, exactToolCounts] = await Promise.all([
      sql`
        SELECT session_id, COUNT(*)::int AS cnt
        FROM download_events
        WHERE session_id = ANY(${sessionIds}::text[])
        GROUP BY session_id
      `,
      sql`
        SELECT session_id, COUNT(*)::int AS cnt
        FROM interaction_events
        WHERE category = 'tool_download'
          AND session_id = ANY(${sessionIds}::text[])
        GROUP BY session_id
      `,
    ]);

    for (const row of exactDlCounts) {
      const sid = String(row.session_id);
      dlCountMap.set(sid, (dlCountMap.get(sid) ?? 0) + Number(row.cnt ?? 0));
    }
    for (const row of exactToolCounts) {
      const sid = String(row.session_id);
      dlCountMap.set(sid, (dlCountMap.get(sid) ?? 0) + Number(row.cnt ?? 0));
    }

    const sessionsNeedingFallback = sessionRows.filter(
      (r) => (dlCountMap.get(String(r.session_id)) ?? 0) === 0
    );
    if (sessionsNeedingFallback.length > 0) {
      const allSlugs = new Set<string>();
      let minTs = Infinity;
      let maxTs = -Infinity;
      for (const r of sessionsNeedingFallback) {
        const sTs = new Date(String(r.started_at)).getTime();
        const eTs = new Date(String(r.last_seen_at)).getTime();
        if (Number.isFinite(sTs) && sTs < minTs) minTs = sTs;
        if (Number.isFinite(eTs) && eTs > maxTs) maxTs = eTs;
        const paths = Array.isArray(r.visited_paths) ? (r.visited_paths as string[]) : [];
        for (const p of paths) {
          const m = /^\/worksheets\/([a-z0-9-]+)$/i.exec(String(p));
          if (m) allSlugs.add(m[1].toLowerCase());
        }
      }

      if (allSlugs.size > 0 && Number.isFinite(minTs) && Number.isFinite(maxTs)) {
        const winStart = new Date(minTs - 2000).toISOString();
        const winEnd = new Date(maxTs + 30000).toISOString();
        const legacyDls = await sql`
          SELECT slug, country, created_at
          FROM download_events
          WHERE session_id IS NULL
            AND is_direct_cdn = FALSE
            AND slug = ANY(${Array.from(allSlugs)}::text[])
            AND created_at >= ${winStart}::timestamptz
            AND created_at <= ${winEnd}::timestamptz
        `;
        for (const r of sessionsNeedingFallback) {
          const sid = String(r.session_id);
          const sStart = new Date(String(r.started_at)).getTime() - 2000;
          const sEnd = new Date(String(r.last_seen_at)).getTime() + 30000;
          const sCountry = r.country ? String(r.country) : null;
          const paths = Array.isArray(r.visited_paths) ? (r.visited_paths as string[]) : [];
          const sSlugs = new Set(
            paths
              .map((p) => /^\/worksheets\/([a-z0-9-]+)$/i.exec(String(p))?.[1]?.toLowerCase())
              .filter((s): s is string => Boolean(s))
          );
          let matched = 0;
          for (const dl of legacyDls) {
            const dlTs = new Date(String(dl.created_at)).getTime();
            const dlSlug = String(dl.slug).toLowerCase();
            const dlCountry = dl.country ? String(dl.country) : null;
            if (
              sSlugs.has(dlSlug) &&
              dlTs >= sStart &&
              dlTs <= sEnd &&
              (!sCountry || !dlCountry || sCountry === dlCountry)
            ) {
              matched += 1;
            }
          }
          if (matched > 0) dlCountMap.set(sid, matched);
        }
      }
    }
  }

  return sessionRows.map((r) => ({
    sessionId: String(r.session_id),
    startedAt:
      r.started_at instanceof Date ? r.started_at.toISOString() : String(r.started_at),
    lastSeenAt:
      r.last_seen_at instanceof Date ? r.last_seen_at.toISOString() : String(r.last_seen_at),
    pageCount: Number(r.page_count ?? 0),
    downloadCount: dlCountMap.get(String(r.session_id)) ?? 0,
    durationSec: Number(r.duration_sec ?? 0),
    entryPath: String(r.entry_path ?? '/'),
    exitPath: String(r.exit_path ?? '/'),
    source: String(r.source ?? 'Direct'),
    deviceType: String(r.device_type ?? 'desktop'),
    country: r.country ? String(r.country) : null,
  }));
}

export async function dbGetDetailedAnalytics(
  days: number,
  options: {
    hideSuspect?: boolean;
    showInternal?: boolean;
    date?: string;
    tzOffset?: number;
    since?: string;
  } = {}
): Promise<DetailedAnalyticsPayload> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const {
    hideSuspect,
    showInternal,
    isValidSince,
    isValidDate,
    rawDate,
    tzOffsetMin,
    safeDays,
    sinceIso,
    untilIso,
  } = resolveAnalyticsWindow(days, options);

  const [
    overviewRows,
    filterCountRows,
    dailyRows,
    sourceRows,
    sectionRows,
    deviceRows,
    countryRows,
    toolViewRows,
    toolDownloadRows,
    topPageRows,
    topWorksheetRows,
    searchRows,
    recentSessionRows,
    wsTotalRows,
    toolTotalRows,
    subTotalRows,
    listenPageRows,
    listenEventSummaryRows,
    topWordRows,
    gamePageRows,
    gameEventRows,
    funnelViewRows,
    funnelCtaRows,
    funnelDlSummaryRows,
    funnelDlSourceRows,
    funnelDlVariantRows,
    funnelRecentDlRows,
    classSummaryRows,
    classRecentRows,
    recentListenEventRows,
    recentGameViewRows,
    recentGameEventRows,
    whatsNewSummaryRows,
    whatsNewRecentRows,
    periodToolDlRows,
    periodSubRows,
  ] = await Promise.all([
    sql`
      WITH range_pv AS (
        SELECT path, session_id, duration_ms, created_at
        FROM page_views
        WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
          AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
          AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      ),
      session_counts AS (
        SELECT session_id, COUNT(*)::int AS pv_count
        FROM range_pv
        GROUP BY session_id
      )
      SELECT
        (SELECT COUNT(*)::int FROM range_pv) AS total_views,
        (SELECT COUNT(*)::int FROM session_counts) AS unique_sessions,
        (SELECT COUNT(*) FILTER (WHERE pv_count = 1)::int FROM session_counts) AS single_page_sessions,
        (SELECT COALESCE(ROUND(AVG(duration_ms) FILTER (WHERE duration_ms > 0) / 1000.0), 0)::int FROM range_pv) AS avg_duration_sec,
        (SELECT COUNT(*) FILTER (
          WHERE created_at >= DATE_TRUNC('day', NOW())
            AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
            AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
        )::int FROM page_views) AS today_views,
        (SELECT COUNT(DISTINCT session_id) FILTER (
          WHERE created_at >= DATE_TRUNC('day', NOW())
            AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
            AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
        )::int FROM page_views) AS today_sessions
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE COALESCE(is_suspect, FALSE) = TRUE)::int AS suspect_views,
        COUNT(*) FILTER (WHERE COALESCE(is_internal, FALSE) = TRUE)::int AS internal_views
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
    `,
    sql`
      SELECT
        TO_CHAR(DATE_TRUNC('day', created_at - (${tzOffsetMin} * INTERVAL '1 minute')), 'YYYY-MM-DD') AS date,
        COUNT(*)::int AS views,
        COUNT(DISTINCT session_id)::int AS sessions
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      GROUP BY 1
      ORDER BY 1 ASC
    `,
    sql`
      SELECT
        COALESCE(NULLIF(utm_source, ''), NULLIF(referrer_host, ''), 'Direct') AS source,
        COALESCE(
          NULLIF(utm_medium, ''),
          CASE WHEN NULLIF(referrer_host, '') IS NOT NULL THEN 'referral' ELSE 'direct' END
        ) AS medium,
        COUNT(*)::int AS views,
        COUNT(DISTINCT session_id)::int AS sessions,
        COALESCE(ROUND(AVG(duration_ms) FILTER (WHERE duration_ms > 0) / 1000.0), 0)::int AS avg_duration_sec
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      GROUP BY 1, 2
      ORDER BY views DESC, sessions DESC
      LIMIT 40
    `,
    sql`
      SELECT
        CASE
          WHEN path = '/' THEN 'home'
          WHEN path LIKE '/tools%' THEN 'tools'
          WHEN path LIKE '/worksheets%' THEN 'worksheets'
          WHEN path LIKE '/listen%' THEN 'listen'
          WHEN path LIKE '/games%' THEN 'games'
          WHEN path LIKE '/clipart%' THEN 'clipart'
          WHEN path LIKE '/blog%' OR path LIKE '/guides%' THEN 'blog'
          ELSE 'other'
        END AS section,
        COUNT(*)::int AS views,
        COUNT(DISTINCT session_id)::int AS sessions,
        COALESCE(ROUND(AVG(duration_ms) FILTER (WHERE duration_ms > 0) / 1000.0), 0)::int AS avg_duration_sec
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      GROUP BY 1
      ORDER BY views DESC
    `,
    sql`
      SELECT
        COALESCE(NULLIF(device_type, ''), 'desktop') AS device_type,
        COUNT(*)::int AS views,
        COUNT(DISTINCT session_id)::int AS sessions
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      GROUP BY 1
      ORDER BY views DESC
    `,
    sql`
      SELECT
        COALESCE(NULLIF(country, ''), 'Bilinmiyor') AS country,
        COUNT(*)::int AS views,
        COUNT(DISTINCT session_id)::int AS sessions
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      GROUP BY 1
      ORDER BY views DESC, sessions DESC
      LIMIT 20
    `,
    sql`
      SELECT
        path,
        CASE
          WHEN path = '/tools' THEN '_index'
          ELSE SPLIT_PART(SUBSTRING(path FROM 8), '/', 1)
        END AS slug,
        COUNT(*)::int AS views,
        COUNT(DISTINCT session_id)::int AS sessions,
        COALESCE(ROUND(AVG(duration_ms) FILTER (WHERE duration_ms > 0) / 1000.0), 0)::int AS avg_duration_sec
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
        AND (path = '/tools' OR path LIKE '/tools/%')
      GROUP BY path, 2
      ORDER BY views DESC
    `,
    sql`SELECT slug, download_count FROM tool_downloads`,
    sql`
      SELECT
        path,
        COUNT(*)::int AS views,
        COUNT(DISTINCT session_id)::int AS sessions,
        COUNT(*) FILTER (WHERE is_exit = TRUE)::int AS exits,
        COALESCE(ROUND(AVG(duration_ms) FILTER (WHERE duration_ms > 0) / 1000.0), 0)::int AS avg_duration_sec
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      GROUP BY path
      ORDER BY views DESC, sessions DESC
      LIMIT 30
    `,
    sql`
      WITH period_pv AS (
        SELECT
          SPLIT_PART(SUBSTRING(path FROM 13), '/', 1) AS slug,
          COUNT(*)::int AS period_views
        FROM page_views
        WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
          AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
          AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
          AND path LIKE '/worksheets/%'
        GROUP BY 1
      ),
      all_pv AS (
        SELECT
          SPLIT_PART(SUBSTRING(path FROM 13), '/', 1) AS slug,
          COUNT(*)::int AS total_views
        FROM page_views
        WHERE path LIKE '/worksheets/%'
          AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
          AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
        GROUP BY 1
      )
      SELECT
        w.slug,
        w.title,
        w.subject,
        COALESCE(p.period_views, 0)::int AS period_views,
        COALESCE(a.total_views, 0)::int AS total_views,
        w.download_count::int AS downloads
      FROM worksheets w
      LEFT JOIN period_pv p ON p.slug = w.slug
      LEFT JOIN all_pv a ON a.slug = w.slug
      ORDER BY period_views DESC, downloads DESC, total_views DESC
      LIMIT 60
    `,
    sql`
      SELECT query, search_count, zero_result_count, last_searched_at
      FROM search_queries
      WHERE last_searched_at >= ${sinceIso}::timestamptz AND last_searched_at < ${untilIso}::timestamptz
      ORDER BY last_searched_at DESC, search_count DESC
      LIMIT 20
    `,
    sql`
      SELECT
        session_id,
        MIN(created_at) AS started_at,
        MAX(created_at) AS last_seen_at,
        COUNT(*)::int AS page_count,
        COALESCE(ROUND(SUM(duration_ms) / 1000.0), 0)::int AS duration_sec,
        (ARRAY_AGG(path ORDER BY created_at ASC, id ASC))[1] AS entry_path,
        (ARRAY_AGG(path ORDER BY created_at DESC, id DESC))[1] AS exit_path,
        ARRAY_AGG(DISTINCT path) AS visited_paths,
        COALESCE(
          (ARRAY_AGG(COALESCE(NULLIF(utm_source, ''), NULLIF(referrer_host, '')) ORDER BY created_at ASC, id ASC)
            FILTER (WHERE COALESCE(NULLIF(utm_source, ''), NULLIF(referrer_host, '')) IS NOT NULL))[1],
          'Direct'
        ) AS source,
        COALESCE((ARRAY_AGG(device_type ORDER BY created_at ASC, id ASC))[1], 'desktop') AS device_type,
        (ARRAY_AGG(country ORDER BY created_at ASC, id ASC) FILTER (WHERE country IS NOT NULL))[1] AS country
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      GROUP BY session_id
      ORDER BY MAX(created_at) DESC
      LIMIT 25
    `,
    sql`SELECT COALESCE(SUM(download_count), 0)::int AS total FROM worksheets`,
    sql`SELECT COALESCE(SUM(download_count), 0)::int AS total FROM tool_downloads`,
    sql`SELECT COUNT(*)::int AS total FROM newsletter_subscribers`,
    sql`
      SELECT
        path,
        COUNT(*)::int AS views,
        COUNT(DISTINCT session_id)::int AS sessions
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
        AND path LIKE '/listen%'
      GROUP BY path
      ORDER BY views DESC
      LIMIT 15
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE action = 'word_play')::int AS word_plays,
        COUNT(*) FILTER (WHERE action = 'play_all')::int AS play_all_count,
        COUNT(*) FILTER (WHERE action = 'quiz_start')::int AS quiz_starts,
        COUNT(*) FILTER (WHERE action = 'quiz_correct')::int AS quiz_corrects,
        COUNT(*) FILTER (WHERE action = 'qr_download')::int AS qr_downloads
      FROM interaction_events
      WHERE category = 'listen'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
    `,
    sql`
      SELECT target AS word, COUNT(*)::int AS plays
      FROM interaction_events
      WHERE category = 'listen'
        AND action = 'word_play'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
      GROUP BY target
      ORDER BY plays DESC
      LIMIT 15
    `,
    sql`
      SELECT
        CASE
          WHEN path = '/games' THEN '_hub'
          ELSE SPLIT_PART(SUBSTRING(path FROM 8), '/', 1)
        END AS slug,
        COUNT(*)::int AS views,
        COUNT(DISTINCT session_id)::int AS sessions
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
        AND path LIKE '/games%'
      GROUP BY 1
      ORDER BY views DESC
      LIMIT 15
    `,
    sql`
      SELECT
        target AS slug,
        COUNT(*) FILTER (WHERE action = 'game_start')::int AS starts,
        COUNT(*) FILTER (WHERE action = 'game_complete')::int AS completes
      FROM interaction_events
      WHERE category = 'game'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
      GROUP BY target
    `,
    sql`
      SELECT COUNT(*)::int AS detail_views
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND path LIKE '/worksheets/%'
        AND path NOT IN ('/worksheets/alphabet', '/worksheets/phonics', '/worksheets/numbers-counting', '/worksheets/shapes-colors', '/worksheets/vocabulary', '/worksheets/thinking-skills')
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
    `,
    sql`
      SELECT COUNT(*)::int AS cta_clicks
      FROM interaction_events
      WHERE category = 'download_cta'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
    `,
    sql`
      WITH dedup_dl AS (
        SELECT d.*
        FROM download_events d
        WHERE d.created_at >= ${sinceIso}::timestamptz AND d.created_at < ${untilIso}::timestamptz
          AND (${!hideSuspect} OR COALESCE(d.is_suspect, FALSE) = FALSE)
          AND (${showInternal} OR COALESCE(d.is_internal, FALSE) = FALSE)
          AND (
            d.is_direct_cdn = FALSE
            OR NOT EXISTS (
              SELECT 1 FROM download_events p
              WHERE p.is_direct_cdn = FALSE
                AND p.slug = d.slug
                AND p.paper = d.paper
                AND p.variant = d.variant
                AND ABS(EXTRACT(EPOCH FROM (d.created_at - p.created_at))) <= 5
            )
          )
      )
      SELECT
        COUNT(*) FILTER (WHERE is_direct_cdn = FALSE)::int AS onsite_downloads,
        COUNT(*) FILTER (WHERE is_direct_cdn = TRUE)::int AS direct_cdn_hits
      FROM dedup_dl
    `,
    sql`
      WITH dedup_dl AS (
        SELECT d.*
        FROM download_events d
        WHERE d.created_at >= ${sinceIso}::timestamptz AND d.created_at < ${untilIso}::timestamptz
          AND (${!hideSuspect} OR COALESCE(d.is_suspect, FALSE) = FALSE)
          AND (${showInternal} OR COALESCE(d.is_internal, FALSE) = FALSE)
          AND (
            d.is_direct_cdn = FALSE
            OR NOT EXISTS (
              SELECT 1 FROM download_events p
              WHERE p.is_direct_cdn = FALSE
                AND p.slug = d.slug
                AND p.paper = d.paper
                AND p.variant = d.variant
                AND ABS(EXTRACT(EPOCH FROM (d.created_at - p.created_at))) <= 5
            )
          )
      )
      SELECT source, COUNT(*)::int AS count
      FROM dedup_dl
      GROUP BY source
      ORDER BY count DESC
    `,
    sql`
      SELECT CONCAT(UPPER(paper), ' · ', CASE WHEN variant = 'color' THEN 'Color' ELSE 'B&W' END) AS label, COUNT(*)::int AS count
      FROM download_events
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND is_direct_cdn = FALSE
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      GROUP BY 1
      ORDER BY count DESC
    `,
    sql`
      SELECT d.slug, d.paper, d.variant, d.source, d.is_direct_cdn, d.created_at
      FROM download_events d
      WHERE d.created_at >= ${sinceIso}::timestamptz AND d.created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(d.is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(d.is_internal, FALSE) = FALSE)
        AND (
          d.is_direct_cdn = FALSE
          OR NOT EXISTS (
            SELECT 1 FROM download_events p
            WHERE p.is_direct_cdn = FALSE
              AND p.slug = d.slug
              AND p.paper = d.paper
              AND p.variant = d.variant
              AND ABS(EXTRACT(EPOCH FROM (d.created_at - p.created_at))) <= 5
          )
        )
      ORDER BY d.created_at DESC
      LIMIT 15
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE action = 'class_create')::int AS created,
        COUNT(*) FILTER (WHERE action = 'class_update')::int AS updated,
        COUNT(*) FILTER (WHERE action = 'class_delete')::int AS deleted,
        COUNT(*) FILTER (WHERE action = 'class_import')::int AS imported,
        COUNT(*) FILTER (WHERE action = 'class_export')::int AS exported,
        COALESCE(
          ROUND(
            AVG((meta_json->>'studentCount')::numeric)
              FILTER (WHERE action IN ('class_create', 'class_update') AND meta_json->>'studentCount' ~ '^[0-9]+$'),
            1
          ),
          0
        )::float8 AS avg_students
      FROM interaction_events
      WHERE category = 'classes'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
    `,
    sql`
      SELECT action, target, meta_json, created_at
      FROM interaction_events
      WHERE category = 'classes'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      ORDER BY created_at DESC
      LIMIT 15
    `,
    sql`
      SELECT action, target, created_at
      FROM interaction_events
      WHERE category = 'listen'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      ORDER BY created_at DESC
      LIMIT 30
    `,
    sql`
      SELECT
        CASE
          WHEN path = '/games' THEN '_hub'
          ELSE SPLIT_PART(SUBSTRING(path FROM 8), '/', 1)
        END AS slug,
        country,
        device_type,
        COALESCE(ROUND(duration_ms / 1000.0), 0)::int AS duration_sec,
        created_at
      FROM page_views
      WHERE path LIKE '/games%'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      ORDER BY created_at DESC
      LIMIT 30
    `,
    sql`
      SELECT action, target, created_at
      FROM interaction_events
      WHERE category = 'game'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      ORDER BY created_at DESC
      LIMIT 20
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE action = 'shown')::int AS shown,
        COUNT(*) FILTER (WHERE action = 'click')::int AS clicks,
        COUNT(*) FILTER (WHERE action = 'dismiss')::int AS dismissals
      FROM interaction_events
      WHERE category = 'whats_new'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
    `,
    sql`
      SELECT action, target, created_at
      FROM interaction_events
      WHERE category = 'whats_new'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      ORDER BY created_at DESC
      LIMIT 20
    `,
    sql`
      SELECT COUNT(*)::int AS total
      FROM interaction_events
      WHERE category = 'tool_download'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
    `,
    sql`
      SELECT COUNT(*)::int AS total
      FROM newsletter_subscribers
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
    `,
  ]);

  const ov = overviewRows[0] || {};
  const totalViews = Number(ov.total_views ?? 0);
  const uniqueSessions = Number(ov.unique_sessions ?? 0);
  const singlePageSessions = Number(ov.single_page_sessions ?? 0);

  const downloadMap = new Map<string, number>();
  for (const r of toolDownloadRows) {
    downloadMap.set(String(r.slug), Number(r.download_count ?? 0));
  }

  const seenToolSlugs = new Set<string>();
  const toolsPerformance: DetailedAnalyticsPayload['toolsPerformance'] = [];
  for (const r of toolViewRows) {
    const slug = String(r.slug || '_index');
    seenToolSlugs.add(slug);
    toolsPerformance.push({
      slug,
      path: String(r.path),
      views: Number(r.views ?? 0),
      sessions: Number(r.sessions ?? 0),
      avgDurationSec: Number(r.avg_duration_sec ?? 0),
      downloads: downloadMap.get(slug) ?? 0,
    });
  }
  for (const [slug, downloads] of downloadMap.entries()) {
    if (!seenToolSlugs.has(slug) && downloads > 0) {
      toolsPerformance.push({
        slug,
        path: `/tools/${slug}`,
        views: 0,
        sessions: 0,
        avgDurationSec: 0,
        downloads,
      });
    }
  }
  toolsPerformance.sort((a, b) => b.views - a.views || b.downloads - a.downloads);

  const [songViewRows, songInteractionRows] = await Promise.all([
    sql`
      SELECT
        path,
        CASE WHEN path = '/songs' THEN '_hub' ELSE SPLIT_PART(SUBSTRING(path FROM 8), '/', 1) END AS slug,
        COUNT(*)::int AS views,
        COUNT(DISTINCT session_id)::int AS sessions,
        COALESCE(ROUND(AVG(duration_ms) FILTER (WHERE duration_ms > 0) / 1000.0), 0)::int AS avg_duration_sec
      FROM page_views
      WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
        AND (path = '/songs' OR path LIKE '/songs/%')
      GROUP BY path, 2
      ORDER BY views DESC
    `,
    sql`
      SELECT
        target AS slug,
        COUNT(*) FILTER (WHERE action = 'play')::int AS plays,
        COUNT(*) FILTER (WHERE action = 'print_lyrics')::int AS prints
      FROM interaction_events
      WHERE category = 'song'
        AND created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
        AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
        AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
      GROUP BY target
    `,
  ]);

  const songActionMap = new Map<string, { plays: number; prints: number }>();
  for (const r of songInteractionRows) {
    songActionMap.set(String(r.slug), {
      plays: Number(r.plays ?? 0),
      prints: Number(r.prints ?? 0),
    });
  }

  const seenSongSlugs = new Set<string>();
  const songsPerformance: NonNullable<DetailedAnalyticsPayload['songsPerformance']> = [];
  for (const r of songViewRows) {
    const slug = String(r.slug || '_hub');
    seenSongSlugs.add(slug);
    const acts = songActionMap.get(slug) ?? { plays: 0, prints: 0 };
    songsPerformance.push({
      slug,
      path: String(r.path),
      views: Number(r.views ?? 0),
      sessions: Number(r.sessions ?? 0),
      avgDurationSec: Number(r.avg_duration_sec ?? 0),
      plays: acts.plays,
      prints: acts.prints,
    });
  }
  for (const [slug, acts] of songActionMap.entries()) {
    if (!seenSongSlugs.has(slug) && (acts.plays > 0 || acts.prints > 0)) {
      songsPerformance.push({
        slug,
        path: `/songs/${slug}`,
        views: 0,
        sessions: 0,
        avgDurationSec: 0,
        plays: acts.plays,
        prints: acts.prints,
      });
    }
  }
  songsPerformance.sort((a, b) => b.views - a.views || b.plays - a.plays);

  const fc = filterCountRows[0] || {};
  const aiBreakdownMap = new Map<string, { views: number; sessions: number; durWeighted: number }>();
  const nonAiSources: DetailedAnalyticsPayload['sources'] = [];

  for (const r of sourceRows) {
    const rawSource = String(r.source);
    const medium = String(r.medium);
    const views = Number(r.views ?? 0);
    const sessions = Number(r.sessions ?? 0);
    const avgDur = Number(r.avg_duration_sec ?? 0);
    const aiKey = classifyAiSource(rawSource);
    if (aiKey) {
      const prev = aiBreakdownMap.get(aiKey) || { views: 0, sessions: 0, durWeighted: 0 };
      prev.views += views;
      prev.sessions += sessions;
      prev.durWeighted += avgDur * views;
      aiBreakdownMap.set(aiKey, prev);
    } else {
      nonAiSources.push({
        source: rawSource,
        medium,
        views,
        sessions,
        avgDurationSec: avgDur,
      });
    }
  }

  const aiBreakdown = Array.from(aiBreakdownMap.entries())
    .map(([source, val]) => ({
      source,
      views: val.views,
      sessions: val.sessions,
      avgDurationSec: val.views > 0 ? Math.round(val.durWeighted / val.views) : 0,
    }))
    .sort((a, b) => b.views - a.views || b.sessions - a.sessions);

  const groupedSources = [...nonAiSources];
  if (aiBreakdown.length > 0) {
    const aiViews = aiBreakdown.reduce((sum, item) => sum + item.views, 0);
    const aiSessions = aiBreakdown.reduce((sum, item) => sum + item.sessions, 0);
    const aiDurWeighted = aiBreakdown.reduce((sum, item) => sum + item.avgDurationSec * item.views, 0);
    groupedSources.push({
      source: 'AI',
      medium: 'ai',
      views: aiViews,
      sessions: aiSessions,
      avgDurationSec: aiViews > 0 ? Math.round(aiDurWeighted / aiViews) : 0,
    });
  }
  groupedSources.sort((a, b) => b.views - a.views || b.sessions - a.sessions);

  return {
    days: safeDays,
    generatedAt: new Date().toISOString(),
    overview: {
      totalViews,
      uniqueSessions,
      avgPagesPerSession:
        uniqueSessions > 0 ? Math.round((totalViews / uniqueSessions) * 10) / 10 : 0,
      avgDurationSec: Number(ov.avg_duration_sec ?? 0),
      bounceRatePct:
        uniqueSessions > 0 ? Math.round((singlePageSessions / uniqueSessions) * 100) : 0,
      todayViews: Number(ov.today_views ?? 0),
      todaySessions: Number(ov.today_sessions ?? 0),
      worksheetDownloadsTotal: Number(wsTotalRows[0]?.total ?? 0),
      toolDownloadsTotal: Number(toolTotalRows[0]?.total ?? 0),
      subscribersTotal: Number(subTotalRows[0]?.total ?? 0),
      periodWorksheetDownloads:
        Number(funnelDlSummaryRows[0]?.onsite_downloads ?? 0) +
        Number(funnelDlSummaryRows[0]?.direct_cdn_hits ?? 0),
      periodToolDownloads: Number(periodToolDlRows[0]?.total ?? 0),
      periodNewSubscribers: Number(periodSubRows[0]?.total ?? 0),
      suspectViewsCount: Number(fc.suspect_views ?? 0),
      internalViewsCount: Number(fc.internal_views ?? 0),
    },
    dailyTrend: dailyRows.map((r) => ({
      date: String(r.date),
      views: Number(r.views ?? 0),
      sessions: Number(r.sessions ?? 0),
    })),
    sources: groupedSources.slice(0, 25),
    aiBreakdown,
    downloadFunnel: {
      detailViews: Number(funnelViewRows[0]?.detail_views ?? 0),
      ctaClicks: Number(funnelCtaRows[0]?.cta_clicks ?? 0),
      onsiteDownloads: Number(funnelDlSummaryRows[0]?.onsite_downloads ?? 0),
      directCdnPdfHits: Number(funnelDlSummaryRows[0]?.direct_cdn_hits ?? 0),
      bySource: funnelDlSourceRows.map((r) => ({
        source: String(r.source),
        count: Number(r.count ?? 0),
      })),
      byVariantPaper: funnelDlVariantRows.map((r) => ({
        label: String(r.label),
        count: Number(r.count ?? 0),
      })),
      recentDownloads: funnelRecentDlRows.map((r) => ({
        slug: String(r.slug),
        paper: String(r.paper),
        variant: String(r.variant),
        source: String(r.source),
        isDirectCdn: Boolean(r.is_direct_cdn),
        createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
      })),
    },
    sections: sectionRows.map((r) => {
      const section = String(r.section);
      return {
        section,
        label: SECTION_LABELS[section] ?? section,
        views: Number(r.views ?? 0),
        sessions: Number(r.sessions ?? 0),
        avgDurationSec: Number(r.avg_duration_sec ?? 0),
      };
    }),
    devices: deviceRows.map((r) => ({
      deviceType: String(r.device_type),
      views: Number(r.views ?? 0),
      sessions: Number(r.sessions ?? 0),
    })),
    countries: countryRows.map((r) => ({
      country: String(r.country),
      views: Number(r.views ?? 0),
      sessions: Number(r.sessions ?? 0),
    })),
    toolsPerformance,
    songsPerformance,
    topPages: topPageRows.map((r) => ({
      path: String(r.path),
      views: Number(r.views ?? 0),
      sessions: Number(r.sessions ?? 0),
      exits: Number(r.exits ?? 0),
      avgDurationSec: Number(r.avg_duration_sec ?? 0),
    })),
    topWorksheets: topWorksheetRows.map((r) => ({
      slug: String(r.slug),
      title: String(r.title),
      subject: String(r.subject),
      periodViews: Number(r.period_views ?? 0),
      totalViews: Number(r.total_views ?? 0),
      downloads: Number(r.downloads ?? 0),
    })),
    topSearches: searchRows.map((r) => ({
      query: String(r.query),
      count: Number(r.search_count ?? 0),
      zeroResults: Number(r.zero_result_count ?? 0),
      lastSearchedAt:
        r.last_searched_at instanceof Date
          ? r.last_searched_at.toISOString()
          : String(r.last_searched_at),
    })),
    recentSessions: await enrichSessionRowsWithDownloads(sql, recentSessionRows),
    engagement: (() => {
      const listenViews = listenPageRows.reduce((s, r) => s + Number(r.views ?? 0), 0);
      const listenSessions = listenPageRows.reduce((s, r) => s + Number(r.sessions ?? 0), 0);
      const lSum = listenEventSummaryRows[0] || {};
      const gameEventMap = new Map<string, { starts: number; completes: number }>();
      let gameStarts = 0;
      let gameCompletes = 0;
      for (const r of gameEventRows) {
        const st = Number(r.starts ?? 0);
        const cp = Number(r.completes ?? 0);
        gameStarts += st;
        gameCompletes += cp;
        gameEventMap.set(String(r.slug), { starts: st, completes: cp });
      }
      const gameViews = gamePageRows.reduce((s, r) => s + Number(r.views ?? 0), 0);
      const gameSessions = gamePageRows.reduce((s, r) => s + Number(r.sessions ?? 0), 0);
      return {
        listenViews,
        listenSessions,
        wordPlays: Number(lSum.word_plays ?? 0),
        playAllCount: Number(lSum.play_all_count ?? 0),
        quizStarts: Number(lSum.quiz_starts ?? 0),
        quizCorrects: Number(lSum.quiz_corrects ?? 0),
        qrDownloads: Number(lSum.qr_downloads ?? 0),
        topWords: topWordRows.map((r) => ({
          word: String(r.word),
          plays: Number(r.plays ?? 0),
        })),
        topListenPages: listenPageRows.map((r) => ({
          path: String(r.path),
          views: Number(r.views ?? 0),
          sessions: Number(r.sessions ?? 0),
        })),
        gameViews,
        gameSessions,
        gameStarts,
        gameCompletes,
        topGames: gamePageRows.map((r) => {
          const slug = String(r.slug);
          const ev = gameEventMap.get(slug);
          return {
            slug,
            views: Number(r.views ?? 0),
            starts: ev?.starts ?? 0,
            completes: ev?.completes ?? 0,
          };
        }),
        recentListenEvents: recentListenEventRows.map((r) => ({
          action: String(r.action),
          target: String(r.target),
          createdAt: new Date(r.created_at as string | Date).toISOString(),
        })),
        recentGameActivity: [
          ...recentGameViewRows.map((r) => ({
            type: 'view' as const,
            slug: String(r.slug),
            action: 'view',
            country: r.country ? String(r.country) : null,
            deviceType: r.device_type ? String(r.device_type) : null,
            durationSec: Number(r.duration_sec ?? 0),
            createdAt: new Date(r.created_at as string | Date).toISOString(),
          })),
          ...recentGameEventRows.map((r) => ({
            type: 'event' as const,
            slug: String(r.target),
            action: String(r.action),
            country: null,
            deviceType: null,
            durationSec: null,
            createdAt: new Date(r.created_at as string | Date).toISOString(),
          })),
        ]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 30),
        classes: (() => {
          const cSum = classSummaryRows[0] || {};
          return {
            created: Number(cSum.created ?? 0),
            updated: Number(cSum.updated ?? 0),
            deleted: Number(cSum.deleted ?? 0),
            imported: Number(cSum.imported ?? 0),
            exported: Number(cSum.exported ?? 0),
            avgStudents: Number(cSum.avg_students ?? 0),
            recentEvents: classRecentRows.map((r) => {
              const meta = (r.meta_json && typeof r.meta_json === 'object' ? r.meta_json : {}) as Record<string, unknown>;
              return {
                action: String(r.action),
                target: String(r.target),
                studentCount: typeof meta.studentCount === 'number' ? meta.studentCount : null,
                totalClasses: typeof meta.totalClasses === 'number' ? meta.totalClasses : null,
                createdAt: new Date(r.created_at as string | Date).toISOString(),
              };
            }),
          };
        })(),
        whatsNew: (() => {
          const wSum = whatsNewSummaryRows[0] || {};
          return {
            shown: Number(wSum.shown ?? 0),
            clicks: Number(wSum.clicks ?? 0),
            dismissals: Number(wSum.dismissals ?? 0),
            recentEvents: whatsNewRecentRows.map((r) => ({
              action: String(r.action),
              target: String(r.target),
              createdAt: new Date(r.created_at as string | Date).toISOString(),
            })),
          };
        })(),
      };
    })(),
  };
}

export async function dbUpsertActiveSession(input: {
  sessionId: string;
  path: string;
  deviceType: 'mobile' | 'desktop';
  source?: string | null;
  country?: string | null;
  city?: string | null;
  browserFamily?: string | null;
  osFamily?: string | null;
  isSuspect?: boolean;
  isInternal?: boolean;
  incrementPage?: boolean;
}): Promise<void> {
  const cleanSession = input.sessionId.trim().slice(0, 64);
  if (!cleanSession) return;
  const cleanPath = input.path.trim().slice(0, 200) || '/';
  const device = input.deviceType === 'mobile' ? 'mobile' : 'desktop';
  const cleanSource = input.source
    ? input.source.trim().slice(0, 120) || 'Direct'
    : 'Direct';
  const cleanCountry = input.country
    ? input.country.trim().toUpperCase().slice(0, 8) || null
    : null;
  const cleanCity = input.city ? input.city.trim().slice(0, 80) || null : null;
  const cleanBrowser = input.browserFamily ? input.browserFamily.trim().slice(0, 24) || null : null;
  const cleanOs = input.osFamily ? input.osFamily.trim().slice(0, 24) || null : null;
  const isSuspect = Boolean(input.isSuspect);
  const isInternal = Boolean(input.isInternal);
  const pageDelta = input.incrementPage ? 1 : 0;

  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    INSERT INTO active_sessions (
      session_id, current_path, entry_path, page_count, device_type, source, country, city,
      browser_family, os_family, is_suspect, is_internal, is_online, started_at, last_seen_at
    )
    VALUES (
      ${cleanSession}, ${cleanPath}, ${cleanPath}, 1, ${device}, ${cleanSource}, ${cleanCountry}, ${cleanCity},
      ${cleanBrowser}, ${cleanOs}, ${isSuspect}, ${isInternal}, TRUE, NOW(), NOW()
    )
    ON CONFLICT (session_id) DO UPDATE SET
      current_path = EXCLUDED.current_path,
      entry_path = CASE
        WHEN active_sessions.last_seen_at < NOW() - INTERVAL '30 minutes' THEN EXCLUDED.current_path
        ELSE active_sessions.entry_path
      END,
      started_at = CASE
        WHEN active_sessions.last_seen_at < NOW() - INTERVAL '30 minutes' THEN NOW()
        ELSE active_sessions.started_at
      END,
      page_count = CASE
        WHEN active_sessions.last_seen_at < NOW() - INTERVAL '30 minutes' THEN 1
        ELSE active_sessions.page_count + ${pageDelta}
      END,
      device_type = EXCLUDED.device_type,
      source = CASE
        WHEN active_sessions.source = 'Direct' AND EXCLUDED.source <> 'Direct' THEN EXCLUDED.source
        ELSE active_sessions.source
      END,
      country = COALESCE(active_sessions.country, EXCLUDED.country),
      city = COALESCE(active_sessions.city, EXCLUDED.city),
      browser_family = COALESCE(active_sessions.browser_family, EXCLUDED.browser_family),
      os_family = COALESCE(active_sessions.os_family, EXCLUDED.os_family),
      is_internal = active_sessions.is_internal OR EXCLUDED.is_internal,
      is_suspect = CASE
        WHEN active_sessions.page_count + ${pageDelta} > 1 OR ${pageDelta} = 0 OR NOT EXCLUDED.is_suspect THEN FALSE
        ELSE active_sessions.is_suspect
      END,
      is_online = TRUE,
      last_seen_at = NOW()
  `;
}

export async function dbMarkSessionOffline(sessionId: string): Promise<void> {
  const cleanSession = sessionId.trim().slice(0, 64);
  if (!cleanSession) return;
  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    UPDATE active_sessions
    SET is_online = FALSE
    WHERE session_id = ${cleanSession}
  `;
}

export async function dbGetLiveAnalytics(): Promise<LiveAnalyticsPayload> {
  await ensureDatabaseSchema();
  const sql = getSql();

  await sql`
    DELETE FROM active_sessions
    WHERE last_seen_at < NOW() - INTERVAL '24 hours'
  `;

  const [countRows, visitorRows] = await Promise.all([
    sql`
      SELECT
        COUNT(*) FILTER (WHERE is_online = TRUE AND last_seen_at >= NOW() - INTERVAL '90 seconds')::int AS active_now,
        COUNT(*) FILTER (WHERE last_seen_at >= NOW() - INTERVAL '5 minutes')::int AS active_5m,
        COUNT(*) FILTER (WHERE last_seen_at >= NOW() - INTERVAL '30 minutes')::int AS active_30m
      FROM active_sessions
      WHERE last_seen_at >= NOW() - INTERVAL '30 minutes'
        AND COALESCE(is_internal, FALSE) = FALSE
        AND COALESCE(is_suspect, FALSE) = FALSE
    `,
    sql`
      SELECT
        session_id,
        current_path,
        entry_path,
        page_count,
        device_type,
        source,
        country,
        city,
        (is_online = TRUE AND last_seen_at >= NOW() - INTERVAL '90 seconds') AS is_active_now,
        started_at,
        last_seen_at,
        GREATEST(0, EXTRACT(EPOCH FROM (last_seen_at - started_at)))::int AS active_seconds,
        GREATEST(0, EXTRACT(EPOCH FROM (NOW() - last_seen_at)))::int AS seconds_since_last_seen
      FROM active_sessions
      WHERE last_seen_at >= NOW() - INTERVAL '5 minutes'
        AND COALESCE(is_internal, FALSE) = FALSE
        AND COALESCE(is_suspect, FALSE) = FALSE
      ORDER BY is_active_now DESC, last_seen_at DESC
      LIMIT 100
    `,
  ]);

  const visitors: LiveVisitorSession[] = visitorRows.map((r) => ({
    sessionId: String(r.session_id),
    currentPath: String(r.current_path ?? '/'),
    entryPath: String(r.entry_path ?? '/'),
    pageCount: Number(r.page_count ?? 1),
    deviceType: String(r.device_type ?? 'desktop'),
    source: String(r.source ?? 'Direct'),
    country: r.country ? String(r.country) : null,
    city: r.city ? String(r.city) : null,
    isOnline: Boolean(r.is_active_now),
    startedAt: r.started_at instanceof Date ? r.started_at.toISOString() : String(r.started_at),
    lastSeenAt:
      r.last_seen_at instanceof Date ? r.last_seen_at.toISOString() : String(r.last_seen_at),
    activeSeconds: Number(r.active_seconds ?? 0),
    secondsSinceLastSeen: Number(r.seconds_since_last_seen ?? 0),
  }));

  const pageMap = new Map<string, { path: string; activeNow: number; active5m: number }>();
  const countryMap = new Map<string, number>();
  let desktop = 0;
  let mobile = 0;

  for (const v of visitors) {
    const existingPage = pageMap.get(v.currentPath) || {
      path: v.currentPath,
      activeNow: 0,
      active5m: 0,
    };
    existingPage.active5m += 1;
    if (v.isOnline) existingPage.activeNow += 1;
    pageMap.set(v.currentPath, existingPage);

    if (v.isOnline) {
      const countryKey = v.country || 'Bilinmiyor';
      countryMap.set(countryKey, (countryMap.get(countryKey) ?? 0) + 1);
      if (v.deviceType === 'mobile') mobile += 1;
      else desktop += 1;
    }
  }

  const activePages = Array.from(pageMap.values()).sort(
    (a, b) => b.activeNow - a.activeNow || b.active5m - a.active5m
  );
  const activeCountries = Array.from(countryMap.entries())
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count);

  const counts = countRows[0] || {};
  return {
    generatedAt: new Date().toISOString(),
    activeNowCount: Number(counts.active_now ?? 0),
    active5mCount: Number(counts.active_5m ?? 0),
    active30mCount: Number(counts.active_30m ?? 0),
    visitors,
    activePages,
    activeCountries,
    activeDevices: { desktop, mobile },
  };
}

export interface SessionDetailTimelineEvent {
  id: string;
  type: 'page_view' | 'download' | 'tool_download' | 'interaction';
  createdAt: string;
  path?: string;
  durationSec?: number;
  isExit?: boolean;
  slug?: string;
  paper?: string;
  variant?: string;
  source?: string;
  category?: string;
  action?: string;
  target?: string;
  meta?: Record<string, unknown> | null;
  inferred?: boolean;
}

export interface SessionDetailPayload {
  found: boolean;
  sessionId: string;
  summary: {
    startedAt: string;
    lastSeenAt: string;
    totalDurationSec: number;
    pageCount: number;
    uniquePageCount: number;
    downloadCount: number;
    interactionCount: number;
    entryPath: string;
    exitPath: string;
    source: string;
    referrerHost: string | null;
    utmSource: string | null;
    utmMedium: string | null;
    deviceType: string;
    country: string | null;
    city: string | null;
    browserFamily: string | null;
    osFamily: string | null;
    isOnline: boolean;
    isSuspect: boolean;
    isInternal: boolean;
  } | null;
  pageViews: Array<{
    id: number;
    path: string;
    durationSec: number;
    isExit: boolean;
    referrerHost: string | null;
    utmSource: string | null;
    utmMedium: string | null;
    createdAt: string;
  }>;
  downloads: Array<{
    id: string;
    kind: 'worksheet' | 'tool';
    slug: string;
    paper: string | null;
    variant: string | null;
    source: string;
    inferred: boolean;
    createdAt: string;
  }>;
  interactions: Array<{
    id: number;
    category: string;
    action: string;
    target: string;
    meta: Record<string, unknown> | null;
    createdAt: string;
  }>;
  timeline: SessionDetailTimelineEvent[];
}

export interface PaginatedSessionsPayload {
  sessions: RecentSessionItem[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
  onlyDownloads: boolean;
}

export async function dbGetPaginatedSessions(
  days: number,
  options: {
    hideSuspect?: boolean;
    showInternal?: boolean;
    date?: string;
    tzOffset?: number;
    since?: string;
    page?: number;
    limit?: number;
    onlyDownloads?: boolean;
  } = {}
): Promise<PaginatedSessionsPayload> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const { hideSuspect, showInternal, sinceIso, untilIso } = resolveAnalyticsWindow(days, options);
  const limit = Math.min(Math.max(Math.floor(options.limit || 25), 1), 100);
  const page = Math.max(Math.floor(options.page || 1), 1);
  const offset = (page - 1) * limit;
  const onlyDownloads = options.onlyDownloads === true;

  const [countRows, rows] = onlyDownloads
    ? await Promise.all([
        sql`
          WITH grouped AS (
            SELECT
              session_id,
              MIN(created_at) AS started_at,
              MAX(created_at) AS last_seen_at,
              ARRAY_AGG(DISTINCT path) AS visited_paths,
              (ARRAY_AGG(country ORDER BY created_at ASC, id ASC) FILTER (WHERE country IS NOT NULL))[1] AS country
            FROM page_views
            WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
              AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
              AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
            GROUP BY session_id
          )
          SELECT COUNT(*)::int AS total
          FROM grouped g
          WHERE EXISTS (
            SELECT 1 FROM download_events d
            WHERE d.session_id = g.session_id
          )
          OR EXISTS (
            SELECT 1 FROM interaction_events ie
            WHERE ie.category = 'tool_download' AND ie.session_id = g.session_id
          )
          OR EXISTS (
            SELECT 1 FROM download_events d
            WHERE d.session_id IS NULL
              AND d.is_direct_cdn = FALSE
              AND d.created_at >= g.started_at - INTERVAL '2 seconds'
              AND d.created_at <= g.last_seen_at + INTERVAL '30 seconds'
              AND ('/worksheets/' || d.slug) = ANY(g.visited_paths)
              AND (g.country IS NULL OR d.country IS NULL OR g.country = d.country)
          )
        `,
        sql`
          WITH grouped AS (
            SELECT
              session_id,
              MIN(created_at) AS started_at,
              MAX(created_at) AS last_seen_at,
              COUNT(*)::int AS page_count,
              COALESCE(ROUND(SUM(duration_ms) / 1000.0), 0)::int AS duration_sec,
              (ARRAY_AGG(path ORDER BY created_at ASC, id ASC))[1] AS entry_path,
              (ARRAY_AGG(path ORDER BY created_at DESC, id DESC))[1] AS exit_path,
              ARRAY_AGG(DISTINCT path) AS visited_paths,
              COALESCE(
                (ARRAY_AGG(COALESCE(NULLIF(utm_source, ''), NULLIF(referrer_host, '')) ORDER BY created_at ASC, id ASC)
                  FILTER (WHERE COALESCE(NULLIF(utm_source, ''), NULLIF(referrer_host, '')) IS NOT NULL))[1],
                'Direct'
              ) AS source,
              COALESCE((ARRAY_AGG(device_type ORDER BY created_at ASC, id ASC))[1], 'desktop') AS device_type,
              (ARRAY_AGG(country ORDER BY created_at ASC, id ASC) FILTER (WHERE country IS NOT NULL))[1] AS country
            FROM page_views
            WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
              AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
              AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
            GROUP BY session_id
          )
          SELECT *
          FROM grouped g
          WHERE EXISTS (
            SELECT 1 FROM download_events d
            WHERE d.session_id = g.session_id
          )
          OR EXISTS (
            SELECT 1 FROM interaction_events ie
            WHERE ie.category = 'tool_download' AND ie.session_id = g.session_id
          )
          OR EXISTS (
            SELECT 1 FROM download_events d
            WHERE d.session_id IS NULL
              AND d.is_direct_cdn = FALSE
              AND d.created_at >= g.started_at - INTERVAL '2 seconds'
              AND d.created_at <= g.last_seen_at + INTERVAL '30 seconds'
              AND ('/worksheets/' || d.slug) = ANY(g.visited_paths)
              AND (g.country IS NULL OR d.country IS NULL OR g.country = d.country)
          )
          ORDER BY g.last_seen_at DESC
          LIMIT ${limit} OFFSET ${offset}
        `,
      ])
    : await Promise.all([
        sql`
          SELECT COUNT(DISTINCT session_id)::int AS total
          FROM page_views
          WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
            AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
            AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
        `,
        sql`
          SELECT
            session_id,
            MIN(created_at) AS started_at,
            MAX(created_at) AS last_seen_at,
            COUNT(*)::int AS page_count,
            COALESCE(ROUND(SUM(duration_ms) / 1000.0), 0)::int AS duration_sec,
            (ARRAY_AGG(path ORDER BY created_at ASC, id ASC))[1] AS entry_path,
            (ARRAY_AGG(path ORDER BY created_at DESC, id DESC))[1] AS exit_path,
            ARRAY_AGG(DISTINCT path) AS visited_paths,
            COALESCE(
              (ARRAY_AGG(COALESCE(NULLIF(utm_source, ''), NULLIF(referrer_host, '')) ORDER BY created_at ASC, id ASC)
                FILTER (WHERE COALESCE(NULLIF(utm_source, ''), NULLIF(referrer_host, '')) IS NOT NULL))[1],
              'Direct'
            ) AS source,
            COALESCE((ARRAY_AGG(device_type ORDER BY created_at ASC, id ASC))[1], 'desktop') AS device_type,
            (ARRAY_AGG(country ORDER BY created_at ASC, id ASC) FILTER (WHERE country IS NOT NULL))[1] AS country
          FROM page_views
          WHERE created_at >= ${sinceIso}::timestamptz AND created_at < ${untilIso}::timestamptz
            AND (${!hideSuspect} OR COALESCE(is_suspect, FALSE) = FALSE)
            AND (${showInternal} OR COALESCE(is_internal, FALSE) = FALSE)
          GROUP BY session_id
          ORDER BY MAX(created_at) DESC
          LIMIT ${limit} OFFSET ${offset}
        `,
      ]);

  const total = Number(countRows[0]?.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const sessions = await enrichSessionRowsWithDownloads(sql, rows);

  return {
    sessions,
    total,
    page,
    totalPages,
    limit,
    onlyDownloads,
  };
}

export async function dbGetSessionDetail(sessionId: string): Promise<SessionDetailPayload> {
  const cleanSession = sessionId.trim().slice(0, 64);
  if (!cleanSession) {
    return {
      found: false,
      sessionId: '',
      summary: null,
      pageViews: [],
      downloads: [],
      interactions: [],
      timeline: [],
    };
  }

  await ensureDatabaseSchema();
  const sql = getSql();

  const [pvRows, activeRows, exactDlRows, interactionRows] = await Promise.all([
    sql`
      SELECT
        id,
        path,
        referrer_host,
        device_type,
        duration_ms,
        is_exit,
        utm_source,
        utm_medium,
        country,
        browser_family,
        os_family,
        is_suspect,
        is_internal,
        created_at
      FROM page_views
      WHERE session_id = ${cleanSession}
      ORDER BY created_at ASC, id ASC
      LIMIT 500
    `,
    sql`
      SELECT
        session_id,
        current_path,
        entry_path,
        page_count,
        device_type,
        source,
        country,
        city,
        browser_family,
        os_family,
        is_online,
        is_suspect,
        is_internal,
        started_at,
        last_seen_at
      FROM active_sessions
      WHERE session_id = ${cleanSession}
      LIMIT 1
    `,
    sql`
      SELECT
        id,
        slug,
        paper,
        variant,
        source,
        created_at
      FROM download_events
      WHERE session_id = ${cleanSession}
      ORDER BY created_at ASC, id ASC
      LIMIT 200
    `,
    sql`
      SELECT
        id,
        category,
        action,
        target,
        meta_json,
        created_at
      FROM interaction_events
      WHERE session_id = ${cleanSession}
      ORDER BY created_at ASC, id ASC
      LIMIT 300
    `,
  ]);

  if (pvRows.length === 0 && activeRows.length === 0 && exactDlRows.length === 0 && interactionRows.length === 0) {
    return {
      found: false,
      sessionId: cleanSession,
      summary: null,
      pageViews: [],
      downloads: [],
      interactions: [],
      timeline: [],
    };
  }

  const active = activeRows[0] as Record<string, unknown> | undefined;
  const firstPv = pvRows[0] as Record<string, unknown> | undefined;
  const lastPv = pvRows[pvRows.length - 1] as Record<string, unknown> | undefined;

  const startedAt = firstPv?.created_at
    ? new Date(String(firstPv.created_at)).toISOString()
    : active?.started_at
      ? new Date(String(active.started_at)).toISOString()
      : new Date().toISOString();
  const lastSeenAt = lastPv?.created_at
    ? new Date(String(lastPv.created_at)).toISOString()
    : active?.last_seen_at
      ? new Date(String(active.last_seen_at)).toISOString()
      : startedAt;

  const pageViews = pvRows.map((r) => ({
    id: Number(r.id),
    path: String(r.path || '/'),
    durationSec: Math.round(Number(r.duration_ms ?? 0) / 1000),
    isExit: Boolean(r.is_exit),
    referrerHost: r.referrer_host ? String(r.referrer_host) : null,
    utmSource: r.utm_source ? String(r.utm_source) : null,
    utmMedium: r.utm_medium ? String(r.utm_medium) : null,
    createdAt: new Date(String(r.created_at)).toISOString(),
  }));

  const firstCountryRow = pvRows.find((r) => r.country);
  const country = firstCountryRow?.country
    ? String(firstCountryRow.country)
    : active?.country
      ? String(active.country)
      : null;

  // For legacy sessions recorded before session_id was attached to download_events,
  // infer matching worksheet downloads that occurred on visited worksheet slugs during the session window.
  let inferredDlRows: Array<Record<string, unknown>> = [];
  if (exactDlRows.length === 0 && pageViews.length > 0) {
    const visitedWorksheetSlugs = Array.from(
      new Set(
        pageViews
          .map((pv) => {
            const m = /^\/worksheets\/([a-z0-9-]+)$/i.exec(pv.path);
            return m ? m[1].toLowerCase() : null;
          })
          .filter((s): s is string => Boolean(s))
      )
    );
    if (visitedWorksheetSlugs.length > 0) {
      const windowStart = new Date(new Date(startedAt).getTime() - 2000).toISOString();
      const windowEnd = new Date(new Date(lastSeenAt).getTime() + 30000).toISOString();
      inferredDlRows = await sql`
        SELECT id, slug, paper, variant, source, created_at
        FROM download_events
        WHERE session_id IS NULL
          AND is_direct_cdn = FALSE
          AND slug = ANY(${visitedWorksheetSlugs}::text[])
          AND created_at >= ${windowStart}::timestamptz
          AND created_at <= ${windowEnd}::timestamptz
          AND (${country === null} OR country = ${country})
        ORDER BY created_at ASC, id ASC
        LIMIT 50
      `;
    }
  }

  const worksheetDownloads = [
    ...exactDlRows.map((r) => ({
      id: `dl-${String(r.id)}`,
      kind: 'worksheet' as const,
      slug: String(r.slug),
      paper: r.paper ? String(r.paper) : 'letter',
      variant: r.variant ? String(r.variant) : 'bw',
      source: String(r.source || 'page'),
      inferred: false,
      createdAt: new Date(String(r.created_at)).toISOString(),
    })),
    ...inferredDlRows.map((r) => ({
      id: `dl-inf-${String(r.id)}`,
      kind: 'worksheet' as const,
      slug: String(r.slug),
      paper: r.paper ? String(r.paper) : 'letter',
      variant: r.variant ? String(r.variant) : 'bw',
      source: String(r.source || 'page'),
      inferred: true,
      createdAt: new Date(String(r.created_at)).toISOString(),
    })),
  ];

  const interactions = interactionRows.map((r) => ({
    id: Number(r.id),
    category: String(r.category),
    action: String(r.action),
    target: String(r.target),
    meta: (r.meta_json as Record<string, unknown> | null) ?? null,
    createdAt: new Date(String(r.created_at)).toISOString(),
  }));

  const toolDownloads = interactions
    .filter((i) => i.category === 'tool_download')
    .map((i) => ({
      id: `tool-${i.id}`,
      kind: 'tool' as const,
      slug: i.target,
      paper: null,
      variant: null,
      source: 'tool',
      inferred: false,
      createdAt: i.createdAt,
    }));

  const downloads = [...worksheetDownloads, ...toolDownloads].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const timeline: SessionDetailTimelineEvent[] = [
    ...pageViews.map((pv) => ({
      id: `pv-${pv.id}`,
      type: 'page_view' as const,
      createdAt: pv.createdAt,
      path: pv.path,
      durationSec: pv.durationSec,
      isExit: pv.isExit,
      source: pv.utmSource || pv.referrerHost || undefined,
    })),
    ...worksheetDownloads.map((dl) => ({
      id: dl.id,
      type: 'download' as const,
      createdAt: dl.createdAt,
      slug: dl.slug,
      paper: dl.paper ?? undefined,
      variant: dl.variant ?? undefined,
      source: dl.source,
      inferred: dl.inferred,
    })),
    ...interactions.map((ev) => ({
      id: `int-${ev.id}`,
      type: ev.category === 'tool_download' ? ('tool_download' as const) : ('interaction' as const),
      createdAt: ev.createdAt,
      category: ev.category,
      action: ev.action,
      target: ev.target,
      meta: ev.meta,
    })),
  ].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const firstSourceRow = pvRows.find((r) => r.utm_source || r.referrer_host);
  const utmSource = firstSourceRow?.utm_source ? String(firstSourceRow.utm_source) : null;
  const utmMedium = firstSourceRow?.utm_medium ? String(firstSourceRow.utm_medium) : null;
  const referrerHost = firstSourceRow?.referrer_host ? String(firstSourceRow.referrer_host) : null;
  const source = utmSource || referrerHost || (active?.source ? String(active.source) : 'Direct');

  const totalDurationSec = pageViews.reduce((acc, pv) => acc + pv.durationSec, 0);
  const uniquePageCount = new Set(pageViews.map((pv) => pv.path)).size;
  const isOnline =
    Boolean(active?.is_online) && Date.now() - new Date(lastSeenAt).getTime() <= 60 * 1000;

  return {
    found: true,
    sessionId: cleanSession,
    summary: {
      startedAt,
      lastSeenAt,
      totalDurationSec,
      pageCount: pageViews.length || Number(active?.page_count ?? 0),
      uniquePageCount,
      downloadCount: downloads.length,
      interactionCount: interactions.length,
      entryPath: pageViews[0]?.path || (active?.entry_path ? String(active.entry_path) : '/'),
      exitPath:
        pageViews[pageViews.length - 1]?.path ||
        (active?.current_path ? String(active.current_path) : '/'),
      source,
      referrerHost,
      utmSource,
      utmMedium,
      deviceType: firstPv?.device_type
        ? String(firstPv.device_type)
        : active?.device_type
          ? String(active.device_type)
          : 'desktop',
      country,
      city: active?.city ? String(active.city) : null,
      browserFamily: firstPv?.browser_family
        ? String(firstPv.browser_family)
        : active?.browser_family
          ? String(active.browser_family)
          : null,
      osFamily: firstPv?.os_family
        ? String(firstPv.os_family)
        : active?.os_family
          ? String(active.os_family)
          : null,
      isOnline,
      isSuspect: pvRows.some((r) => Boolean(r.is_suspect)) || Boolean(active?.is_suspect),
      isInternal: pvRows.some((r) => Boolean(r.is_internal)) || Boolean(active?.is_internal),
    },
    pageViews,
    downloads,
    interactions,
    timeline,
  };
}

export type SundayPackStatus = 'draft' | 'scheduled' | 'emailed' | 'published';

export interface SundayPackItem {
  slug: string;
  title: string;
  description: string;
  howTo: string;
  skills: string[];
  tip: string;
  pdfUrl: string;
  pdfUrlA4?: string | null;
  thumbUrl?: string | null;
}

export interface SundayPackRecord {
  id: number;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  intro: string | null;
  thankYouNote: string | null;
  theme: string | null;
  pdfUrl: string;
  pdfUrlA4: string | null;
  coverImageUrl: string | null;
  items: SundayPackItem[];
  pages: number;
  ages: string;
  publishAt: string;
  sendAt: string | null;
  sentAt: string | null;
  status: SundayPackStatus;
  emailedAt: string | null;
  emailSentCount: number;
  isLiveOnSite: boolean;
  createdAt: string;
  updatedAt: string;
}

export function getNextMonday14UtcIso(fromDate = new Date()): string {
  const d = new Date(fromDate);
  const day = d.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const daysUntilMon = day === 0 ? 1 : 8 - day;
  d.setUTCDate(d.getUTCDate() + daysUntilMon);
  d.setUTCHours(14, 0, 0, 0);
  return d.toISOString();
}

export function computeDefaultSendAtIso(publishAtIso: string): string {
  const d = new Date(publishAtIso);
  const day = d.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const daysBack = day === 0 ? 7 : day;
  d.setUTCDate(d.getUTCDate() - daysBack);
  d.setUTCHours(13, 0, 0, 0);
  return d.toISOString();
}

export const getNextMondayMidnightIso = getNextMonday14UtcIso;

function sanitizeSundayPackItems(raw: unknown): SundayPackItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry): SundayPackItem | null => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;
      const title = typeof obj.title === 'string' ? obj.title.trim() : '';
      const pdfUrl = typeof obj.pdfUrl === 'string' ? obj.pdfUrl.trim() : '';
      if (!title || !pdfUrl) return null;
      const rawSlug =
        typeof obj.slug === 'string' && obj.slug.trim()
          ? obj.slug.trim()
          : title
              .toLowerCase()
              .replace(/[^a-z0-9-]+/g, '-')
              .replace(/^-+|-+$/g, '');
      const skills = Array.isArray(obj.skills)
        ? obj.skills.map((s) => String(s).trim()).filter(Boolean)
        : [];
      return {
        slug: rawSlug,
        title,
        description: typeof obj.description === 'string' ? obj.description.trim() : '',
        howTo: typeof obj.howTo === 'string' ? obj.howTo.trim() : '',
        skills,
        tip: typeof obj.tip === 'string' ? obj.tip.trim() : '',
        pdfUrl,
        pdfUrlA4: typeof obj.pdfUrlA4 === 'string' && obj.pdfUrlA4.trim() ? obj.pdfUrlA4.trim() : null,
        thumbUrl: typeof obj.thumbUrl === 'string' && obj.thumbUrl.trim() ? obj.thumbUrl.trim() : null,
      };
    })
    .filter((item): item is SundayPackItem => item !== null);
}

function mapSundayPackRow(r: Record<string, unknown>): SundayPackRecord {
  const publishAt =
    r.publish_at instanceof Date ? r.publish_at.toISOString() : String(r.publish_at);
  const status = String(r.status || 'scheduled') as SundayPackStatus;
  const isLiveOnSite =
    status === 'published' ||
    ((status === 'scheduled' || status === 'emailed') &&
      new Date(publishAt).getTime() <= Date.now());

  return {
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    subtitle: r.subtitle ? String(r.subtitle) : null,
    description: String(r.description),
    intro: r.intro ? String(r.intro) : null,
    thankYouNote: r.thank_you_note ? String(r.thank_you_note) : null,
    theme: r.theme ? String(r.theme) : null,
    pdfUrl: String(r.pdf_url),
    pdfUrlA4: r.pdf_url_a4 ? String(r.pdf_url_a4) : null,
    coverImageUrl: r.cover_image_url ? String(r.cover_image_url) : null,
    items: sanitizeSundayPackItems(r.items),
    pages: Number(r.pages ?? 1),
    ages: String(r.ages || 'Ages 3–6'),
    publishAt,
    sendAt: r.send_at
      ? r.send_at instanceof Date
        ? r.send_at.toISOString()
        : String(r.send_at)
      : null,
    sentAt: r.sent_at
      ? r.sent_at instanceof Date
        ? r.sent_at.toISOString()
        : String(r.sent_at)
      : null,
    status,
    emailedAt: r.emailed_at
      ? r.emailed_at instanceof Date
        ? r.emailed_at.toISOString()
        : String(r.emailed_at)
      : null,
    emailSentCount: Number(r.email_sent_count ?? 0),
    isLiveOnSite,
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    updatedAt: r.updated_at instanceof Date ? r.updated_at.toISOString() : String(r.updated_at),
  };
}

export async function dbUpsertSundayPack(input: {
  slug: string;
  title: string;
  subtitle?: string | null;
  description: string;
  intro?: string | null;
  thankYouNote?: string | null;
  theme?: string | null;
  pdfUrl: string;
  pdfUrlA4?: string | null;
  coverImageUrl?: string | null;
  items?: SundayPackItem[];
  pages?: number;
  ages?: string;
  publishAt?: string | null;
  sendAt?: string | null;
  status?: SundayPackStatus;
}): Promise<SundayPackRecord> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const cleanSlug = input.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  const publishAtIso =
    input.publishAt && Number.isFinite(Date.parse(input.publishAt))
      ? new Date(input.publishAt).toISOString()
      : getNextMonday14UtcIso();
  const sendAtIso =
    input.sendAt && Number.isFinite(Date.parse(input.sendAt))
      ? new Date(input.sendAt).toISOString()
      : computeDefaultSendAtIso(publishAtIso);
  const status: SundayPackStatus = input.status || 'scheduled';
  const pages = Math.max(1, Math.floor(Number(input.pages) || 1));
  const ages = (input.ages || 'Ages 3–6').trim().slice(0, 60);
  const itemsJson = JSON.stringify(sanitizeSundayPackItems(input.items ?? []));

  const rows = await sql`
    INSERT INTO sunday_packs (
      slug, title, subtitle, description, intro, thank_you_note, theme, pdf_url, pdf_url_a4, cover_image_url,
      items, pages, ages, publish_at, send_at, status, updated_at
    )
    VALUES (
      ${cleanSlug}, ${input.title.trim()}, ${input.subtitle?.trim() || null},
      ${input.description.trim()}, ${input.intro?.trim() || null}, ${input.thankYouNote?.trim() || null},
      ${input.theme?.trim() || null}, ${input.pdfUrl.trim()}, ${input.pdfUrlA4?.trim() || null},
      ${input.coverImageUrl?.trim() || null}, ${itemsJson}::jsonb, ${pages}, ${ages},
      ${publishAtIso}::timestamptz, ${sendAtIso}::timestamptz, ${status}, NOW()
    )
    ON CONFLICT (slug) DO UPDATE SET
      title = EXCLUDED.title,
      subtitle = EXCLUDED.subtitle,
      description = EXCLUDED.description,
      intro = COALESCE(EXCLUDED.intro, sunday_packs.intro),
      thank_you_note = COALESCE(EXCLUDED.thank_you_note, sunday_packs.thank_you_note),
      theme = EXCLUDED.theme,
      pdf_url = EXCLUDED.pdf_url,
      pdf_url_a4 = COALESCE(EXCLUDED.pdf_url_a4, sunday_packs.pdf_url_a4),
      cover_image_url = COALESCE(EXCLUDED.cover_image_url, sunday_packs.cover_image_url),
      items = EXCLUDED.items,
      pages = EXCLUDED.pages,
      ages = EXCLUDED.ages,
      publish_at = EXCLUDED.publish_at,
      send_at = EXCLUDED.send_at,
      status = EXCLUDED.status,
      updated_at = NOW()
    RETURNING *
  `;
  return mapSundayPackRow(rows[0] as Record<string, unknown>);
}

export async function dbListSundayPacks(
  options: { publishedOnly?: boolean } = {}
): Promise<SundayPackRecord[]> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = options.publishedOnly
    ? await sql`
        SELECT * FROM sunday_packs
        WHERE status = 'published'
           OR (status IN ('scheduled', 'emailed') AND publish_at <= NOW())
        ORDER BY publish_at DESC, created_at DESC
        LIMIT 100
      `
    : await sql`
        SELECT * FROM sunday_packs
        ORDER BY publish_at DESC, created_at DESC
        LIMIT 100
      `;
  return rows.map((r) => mapSundayPackRow(r as Record<string, unknown>));
}

export async function dbGetSundayPackBySlug(slug: string): Promise<SundayPackRecord | null> {
  const cleanSlug = slug.trim().toLowerCase().slice(0, 120);
  if (!cleanSlug) return null;
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM sunday_packs WHERE slug = ${cleanSlug} LIMIT 1
  `;
  return rows[0] ? mapSundayPackRow(rows[0] as Record<string, unknown>) : null;
}

export async function dbMarkSundayPackEmailed(slug: string, sentCount: number): Promise<void> {
  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    UPDATE sunday_packs
    SET
      emailed_at = NOW(),
      sent_at = COALESCE(sent_at, NOW()),
      email_sent_count = email_sent_count + ${Math.max(0, sentCount)},
      status = CASE WHEN status = 'draft' OR status = 'scheduled' THEN 'emailed' ELSE status END,
      updated_at = NOW()
    WHERE slug = ${slug}
  `;
}

export async function dbUpdateSundayPackSendAt(
  slug: string,
  sendAtIso: string
): Promise<SundayPackRecord | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE sunday_packs
    SET send_at = ${sendAtIso}::timestamptz, updated_at = NOW()
    WHERE slug = ${slug.trim().toLowerCase()}
    RETURNING *
  `;
  return rows[0] ? mapSundayPackRow(rows[0] as Record<string, unknown>) : null;
}

export async function dbFindDueSundayPacks(): Promise<SundayPackRecord[]> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT *
    FROM sunday_packs
    WHERE send_at IS NOT NULL
      AND send_at <= NOW()
      AND sent_at IS NULL
      AND status IN ('scheduled', 'published')
    ORDER BY send_at ASC
    LIMIT 20
  `;
  return rows.map((r) => mapSundayPackRow(r as Record<string, unknown>));
}

export async function dbAcquireSundayPackSendLock(id: number): Promise<boolean> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE sunday_packs
    SET sending_started_at = NOW(), updated_at = NOW()
    WHERE id = ${id}
      AND sent_at IS NULL
      AND (sending_started_at IS NULL OR sending_started_at < NOW() - INTERVAL '30 minutes')
    RETURNING id
  `;
  return rows.length > 0;
}

export async function dbMarkSundayPackSent(id: number, sentCount: number): Promise<void> {
  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    UPDATE sunday_packs
    SET
      sent_at = NOW(),
      emailed_at = COALESCE(emailed_at, NOW()),
      email_sent_count = email_sent_count + ${Math.max(0, sentCount)},
      status = CASE WHEN status = 'scheduled' THEN 'emailed' ELSE status END,
      updated_at = NOW()
    WHERE id = ${id}
  `;
}

export async function dbRecordEmailCampaign(input: {
  mode: 'single' | 'broadcast' | 'sunday_pack';
  subject: string;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  packSlug?: string | null;
}): Promise<void> {
  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    INSERT INTO email_campaigns (mode, subject, recipient_count, sent_count, failed_count, pack_slug)
    VALUES (
      ${input.mode},
      ${input.subject.slice(0, 200)},
      ${input.recipientCount},
      ${input.sentCount},
      ${input.failedCount},
      ${input.packSlug || null}
    )
  `;
}

export async function dbListEmailCampaigns(limit = 20): Promise<
  Array<{
    id: number;
    mode: string;
    subject: string;
    recipientCount: number;
    sentCount: number;
    failedCount: number;
    packSlug: string | null;
    createdAt: string;
  }>
> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM email_campaigns
    ORDER BY created_at DESC
    LIMIT ${Math.min(Math.max(1, limit), 100)}
  `;
  return rows.map((r) => ({
    id: Number(r.id),
    mode: String(r.mode),
    subject: String(r.subject),
    recipientCount: Number(r.recipient_count ?? 0),
    sentCount: Number(r.sent_count ?? 0),
    failedCount: Number(r.failed_count ?? 0),
    packSlug: r.pack_slug ? String(r.pack_slug) : null,
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
  }));
}

export async function dbHasSuccessfulBroadcastForPack(packSlug: string): Promise<boolean> {
  const cleanSlug = packSlug.trim().toLowerCase().slice(0, 120);
  if (!cleanSlug) return false;
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT 1
    FROM email_campaigns
    WHERE pack_slug = ${cleanSlug}
      AND mode = 'sunday_pack'
      AND sent_count > 0
    LIMIT 1
  `;
  return rows.length > 0;
}

export type FeedbackStatus = 'unresolved' | 'reviewed';

export interface SiteFeedbackRecord {
  id: number;
  message: string;
  email: string | null;
  pagePath: string | null;
  pageContext: string | null;
  status: FeedbackStatus;
  createdAt: string;
  updatedAt: string;
}

export async function dbCreateFeedback(input: {
  message: string;
  email?: string | null;
  pagePath?: string | null;
  pageContext?: string | null;
}): Promise<{ id: number; duplicate: boolean }> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const cleanMessage = input.message.trim().slice(0, 4000);
  const cleanEmail = input.email ? input.email.trim().toLowerCase().slice(0, 200) : null;
  const cleanPath = input.pagePath ? input.pagePath.trim().slice(0, 300) : null;
  const cleanContext = input.pageContext ? input.pageContext.trim().slice(0, 200) : null;

  // Prevent accidental double submissions with identical message + path within 2 minutes
  const dupRows = await sql`
    SELECT id FROM site_feedback
    WHERE message = ${cleanMessage}
      AND COALESCE(page_path, '') = ${cleanPath ?? ''}
      AND created_at >= NOW() - INTERVAL '2 minutes'
    LIMIT 1
  `;
  if (dupRows.length > 0) {
    return { id: Number(dupRows[0].id), duplicate: true };
  }

  const rows = await sql`
    INSERT INTO site_feedback (message, email, page_path, page_context, status)
    VALUES (${cleanMessage}, ${cleanEmail}, ${cleanPath}, ${cleanContext}, 'unresolved')
    RETURNING id
  `;
  return { id: Number(rows[0].id), duplicate: false };
}

export async function dbListFeedback(opts?: {
  status?: 'all' | FeedbackStatus;
  limit?: number;
}): Promise<{ items: SiteFeedbackRecord[]; unresolvedCount: number; totalCount: number }> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const limit = Math.min(Math.max(1, opts?.limit ?? 200), 500);
  const statusFilter = opts?.status && opts.status !== 'all' ? opts.status : null;

  const [rows, countRows] = await Promise.all([
    statusFilter
      ? sql`
          SELECT * FROM site_feedback
          WHERE status = ${statusFilter}
          ORDER BY created_at DESC
          LIMIT ${limit}
        `
      : sql`
          SELECT * FROM site_feedback
          ORDER BY created_at DESC
          LIMIT ${limit}
        `,
    sql`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'unresolved')::int AS unresolved
      FROM site_feedback
    `,
  ]);

  const items: SiteFeedbackRecord[] = rows.map((r) => ({
    id: Number(r.id),
    message: String(r.message ?? ''),
    email: r.email ? String(r.email) : null,
    pagePath: r.page_path ? String(r.page_path) : null,
    pageContext: r.page_context ? String(r.page_context) : null,
    status: r.status === 'reviewed' ? 'reviewed' : 'unresolved',
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    updatedAt: r.updated_at instanceof Date ? r.updated_at.toISOString() : String(r.updated_at),
  }));

  return {
    items,
    unresolvedCount: Number(countRows[0]?.unresolved ?? 0),
    totalCount: Number(countRows[0]?.total ?? 0),
  };
}

export async function dbUpdateFeedbackStatus(id: number, status: FeedbackStatus): Promise<boolean> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE site_feedback
    SET status = ${status}, updated_at = NOW()
    WHERE id = ${id}
    RETURNING id
  `;
  return rows.length > 0;
}

export async function dbDeleteFeedback(id: number): Promise<boolean> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM site_feedback
    WHERE id = ${id}
    RETURNING id
  `;
  return rows.length > 0;
}

function mapSongRow(row: Record<string, unknown>): SongRecord {
  const toIsoOrNull = (val: unknown): string | null =>
    val ? new Date(val as string | Date).toISOString() : null;
  const toStrArray = (val: unknown): string[] =>
    Array.isArray(val) ? val.map((x) => String(x)).filter(Boolean) : [];
  const toActions = (val: unknown): SongAction[] =>
    Array.isArray(val)
      ? val
          .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
          .map((x) => ({
            line: String(x.line ?? ''),
            motion: String(x.motion ?? ''),
          }))
      : [];

  const rawStatus = String(row.status || 'draft');
  const status: SongStatus =
    rawStatus === 'published' || rawStatus === 'scheduled' ? rawStatus : 'draft';

  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    status,
    publishAt: toIsoOrNull(row.publish_at),
    publishedAt: toIsoOrNull(row.published_at),
    createdAt: toIsoOrNull(row.created_at) || new Date().toISOString(),
    updatedAt: toIsoOrNull(row.updated_at) || new Date().toISOString(),
    youtubeId: row.youtube_id ? String(row.youtube_id) : null,
    durationSeconds:
      row.duration_seconds === null || row.duration_seconds === undefined
        ? null
        : Number(row.duration_seconds),
    topic: String(row.topic ?? ''),
    ageRange: String(row.age_range ?? '3-5'),
    seoTitle: String(row.seo_title ?? ''),
    metaDescription: String(row.meta_description ?? ''),
    intro: String(row.intro ?? ''),
    lyrics: String(row.lyrics ?? ''),
    targetVocabulary: toStrArray(row.target_vocabulary),
    languagePattern: String(row.language_pattern ?? ''),
    actions: toActions(row.actions),
    classroomTips: String(row.classroom_tips ?? ''),
    relatedWorksheetSlugs: toStrArray(row.related_worksheet_slugs),
    relatedListenSlugs: toStrArray(row.related_listen_slugs),
    coverImageUrl: row.cover_image_url ? String(row.cover_image_url) : null,
  };
}

export async function dbListSongs(options?: {
  publishedOnly?: boolean;
}): Promise<SongRecord[]> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const publishedOnly = Boolean(options?.publishedOnly);

  const rows = publishedOnly
    ? await sql`
        SELECT * FROM songs
        WHERE status = 'published' AND published_at IS NOT NULL
        ORDER BY published_at DESC, created_at DESC
      `
    : await sql`
        SELECT * FROM songs
        ORDER BY updated_at DESC, created_at DESC
      `;

  return rows.map((r) => mapSongRow(r as Record<string, unknown>));
}

export async function dbGetSongBySlug(slug: string): Promise<SongRecord | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM songs
    WHERE slug = ${slug}
    LIMIT 1
  `;
  if (rows.length === 0) return null;
  return mapSongRow(rows[0] as Record<string, unknown>);
}

export async function dbUpsertSong(
  input: SongUpsertInput & { status: SongStatus; publishAt: string | null; publishedAt: string | null }
): Promise<SongRecord> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const id = input.id?.trim() || input.slug;

  const rows = await sql`
    INSERT INTO songs (
      id,
      slug,
      title,
      status,
      publish_at,
      published_at,
      youtube_id,
      duration_seconds,
      topic,
      age_range,
      seo_title,
      meta_description,
      intro,
      lyrics,
      target_vocabulary,
      language_pattern,
      actions,
      classroom_tips,
      related_worksheet_slugs,
      related_listen_slugs,
      cover_image_url,
      updated_at
    ) VALUES (
      ${id},
      ${input.slug},
      ${input.title},
      ${input.status},
      ${input.publishAt}::timestamptz,
      ${input.publishedAt}::timestamptz,
      ${input.youtubeId ?? null},
      ${input.durationSeconds ?? null},
      ${input.topic ?? ''},
      ${input.ageRange ?? '3-5'},
      ${input.seoTitle ?? ''},
      ${input.metaDescription ?? ''},
      ${input.intro ?? ''},
      ${input.lyrics ?? ''},
      ${JSON.stringify(input.targetVocabulary ?? [])}::jsonb,
      ${input.languagePattern ?? ''},
      ${JSON.stringify(input.actions ?? [])}::jsonb,
      ${input.classroomTips ?? ''},
      ${JSON.stringify(input.relatedWorksheetSlugs ?? [])}::jsonb,
      ${JSON.stringify(input.relatedListenSlugs ?? [])}::jsonb,
      ${input.coverImageUrl ?? null},
      NOW()
    )
    ON CONFLICT (slug) DO UPDATE SET
      title = EXCLUDED.title,
      status = EXCLUDED.status,
      publish_at = EXCLUDED.publish_at,
      published_at = COALESCE(songs.published_at, EXCLUDED.published_at),
      youtube_id = EXCLUDED.youtube_id,
      duration_seconds = EXCLUDED.duration_seconds,
      topic = EXCLUDED.topic,
      age_range = EXCLUDED.age_range,
      seo_title = EXCLUDED.seo_title,
      meta_description = EXCLUDED.meta_description,
      intro = EXCLUDED.intro,
      lyrics = EXCLUDED.lyrics,
      target_vocabulary = EXCLUDED.target_vocabulary,
      language_pattern = EXCLUDED.language_pattern,
      actions = EXCLUDED.actions,
      classroom_tips = EXCLUDED.classroom_tips,
      related_worksheet_slugs = EXCLUDED.related_worksheet_slugs,
      related_listen_slugs = EXCLUDED.related_listen_slugs,
      cover_image_url = EXCLUDED.cover_image_url,
      updated_at = NOW()
    RETURNING *
  `;
  return mapSongRow(rows[0] as Record<string, unknown>);
}

export async function dbDeleteSong(slug: string): Promise<boolean> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM songs
    WHERE slug = ${slug}
    RETURNING slug
  `;
  return rows.length > 0;
}

export async function dbListDueSongs(): Promise<Array<{ slug: string; topic: string }>> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT slug, topic
    FROM songs
    WHERE status = 'scheduled'
      AND published_at IS NULL
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
      AND COALESCE(NULLIF(TRIM(youtube_id), ''), '') <> ''
      AND COALESCE(NULLIF(TRIM(lyrics), ''), '') <> ''
      AND COALESCE(NULLIF(TRIM(intro), ''), '') <> ''
    ORDER BY publish_at ASC
  `;
  return rows.map((r) => ({
    slug: String(r.slug),
    topic: String(r.topic ?? ''),
  }));
}

export async function dbPublishSongIfDue(slug: string): Promise<SongRecord | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE songs
    SET status = 'published',
        published_at = NOW(),
        updated_at = NOW()
    WHERE slug = ${slug}
      AND status = 'scheduled'
      AND published_at IS NULL
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
      AND COALESCE(NULLIF(TRIM(youtube_id), ''), '') <> ''
      AND COALESCE(NULLIF(TRIM(lyrics), ''), '') <> ''
      AND COALESCE(NULLIF(TRIM(intro), ''), '') <> ''
    RETURNING *
  `;
  if (rows.length === 0) return null;
  return mapSongRow(rows[0] as Record<string, unknown>);
}

function mapMiniBookRow(row: Record<string, unknown>): MiniBookRecord {
  const toIsoOrNull = (val: unknown): string | null =>
    val ? new Date(val as string | Date).toISOString() : null;
  const toStrArray = (val: unknown): string[] =>
    Array.isArray(val) ? val.map((x) => String(x)).filter(Boolean) : [];

  const rawStatus = String(row.status || 'draft');
  const status: MiniBookStatus =
    rawStatus === 'published' || rawStatus === 'scheduled' ? rawStatus : 'draft';

  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    seoTitle: String(row.seo_title ?? ''),
    metaDescription: String(row.meta_description ?? ''),
    intro: String(row.intro ?? ''),
    howToUse: String(row.how_to_use ?? ''),
    theme: String(row.theme ?? ''),
    ageRange: String(row.age_range ?? '3-6'),
    vocabulary: toStrArray(row.vocabulary),
    pageTexts: toStrArray(row.page_texts),
    pdfUrl: String(row.pdf_url ?? ''),
    pdfUrlA4: row.pdf_url_a4 ? String(row.pdf_url_a4) : null,
    bigBookPdfUrl: row.big_book_pdf_url ? String(row.big_book_pdf_url) : null,
    colorPdfUrl: row.color_pdf_url ? String(row.color_pdf_url) : null,
    colorPdfUrlA4: row.color_pdf_url_a4 ? String(row.color_pdf_url_a4) : null,
    colorBigBookPdfUrl: row.color_big_book_pdf_url ? String(row.color_big_book_pdf_url) : null,
    previewImage: row.preview_image ? String(row.preview_image) : null,
    coverImage: row.cover_image ? String(row.cover_image) : null,
    pinterestPin: row.pinterest_pin ? String(row.pinterest_pin) : null,
    relatedSongSlug: row.related_song_slug ? String(row.related_song_slug) : null,
    relatedWorksheetSlugs: toStrArray(row.related_worksheet_slugs),
    status,
    publishAt: toIsoOrNull(row.publish_at),
    publishedAt: toIsoOrNull(row.published_at),
    author: 'KinderESL Teaching Team',
    downloadCount: Number(row.download_count ?? 0),
    createdAt: toIsoOrNull(row.created_at) || new Date().toISOString(),
    updatedAt: toIsoOrNull(row.updated_at) || new Date().toISOString(),
  };
}

export async function dbListMiniBooks(options?: {
  publishedOnly?: boolean;
}): Promise<MiniBookRecord[]> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const publishedOnly = Boolean(options?.publishedOnly);

  const rows = publishedOnly
    ? await sql`
        SELECT * FROM mini_books
        WHERE status = 'published' AND published_at IS NOT NULL
        ORDER BY published_at DESC, created_at DESC
      `
    : await sql`
        SELECT * FROM mini_books
        ORDER BY updated_at DESC, created_at DESC
      `;

  return rows.map((r) => mapMiniBookRow(r as Record<string, unknown>));
}

export async function dbGetMiniBookBySlug(slug: string): Promise<MiniBookRecord | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM mini_books
    WHERE slug = ${slug}
    LIMIT 1
  `;
  if (rows.length === 0) return null;
  return mapMiniBookRow(rows[0] as Record<string, unknown>);
}

export async function dbListPublishedMiniBooksBySong(
  songSlug: string
): Promise<MiniBookRecord[]> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM mini_books
    WHERE status = 'published'
      AND published_at IS NOT NULL
      AND related_song_slug = ${songSlug}
    ORDER BY published_at DESC
  `;
  return rows.map((r) => mapMiniBookRow(r as Record<string, unknown>));
}

export async function dbUpsertMiniBook(
  input: Omit<MiniBookRecord, 'createdAt' | 'updatedAt' | 'downloadCount' | 'author'>
): Promise<MiniBookRecord> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const id = input.id?.trim() || input.slug;

  const rows = await sql`
    INSERT INTO mini_books (
      id,
      slug,
      title,
      seo_title,
      meta_description,
      intro,
      how_to_use,
      theme,
      age_range,
      vocabulary,
      page_texts,
      pdf_url,
      pdf_url_a4,
      big_book_pdf_url,
      color_pdf_url,
      color_pdf_url_a4,
      color_big_book_pdf_url,
      preview_image,
      cover_image,
      pinterest_pin,
      related_song_slug,
      related_worksheet_slugs,
      status,
      publish_at,
      published_at,
      updated_at
    ) VALUES (
      ${id},
      ${input.slug},
      ${input.title},
      ${input.seoTitle},
      ${input.metaDescription},
      ${input.intro},
      ${input.howToUse},
      ${input.theme},
      ${input.ageRange},
      ${JSON.stringify(input.vocabulary)}::jsonb,
      ${JSON.stringify(input.pageTexts)}::jsonb,
      ${input.pdfUrl},
      ${input.pdfUrlA4},
      ${input.bigBookPdfUrl},
      ${input.colorPdfUrl},
      ${input.colorPdfUrlA4},
      ${input.colorBigBookPdfUrl},
      ${input.previewImage},
      ${input.coverImage},
      ${input.pinterestPin},
      ${input.relatedSongSlug},
      ${JSON.stringify(input.relatedWorksheetSlugs)}::jsonb,
      ${input.status},
      ${input.publishAt}::timestamptz,
      ${input.publishedAt}::timestamptz,
      NOW()
    )
    ON CONFLICT (slug) DO UPDATE SET
      title = EXCLUDED.title,
      seo_title = EXCLUDED.seo_title,
      meta_description = EXCLUDED.meta_description,
      intro = EXCLUDED.intro,
      how_to_use = EXCLUDED.how_to_use,
      theme = EXCLUDED.theme,
      age_range = EXCLUDED.age_range,
      vocabulary = EXCLUDED.vocabulary,
      page_texts = EXCLUDED.page_texts,
      pdf_url = EXCLUDED.pdf_url,
      pdf_url_a4 = EXCLUDED.pdf_url_a4,
      big_book_pdf_url = EXCLUDED.big_book_pdf_url,
      color_pdf_url = EXCLUDED.color_pdf_url,
      color_pdf_url_a4 = EXCLUDED.color_pdf_url_a4,
      color_big_book_pdf_url = EXCLUDED.color_big_book_pdf_url,
      preview_image = EXCLUDED.preview_image,
      cover_image = EXCLUDED.cover_image,
      pinterest_pin = EXCLUDED.pinterest_pin,
      related_song_slug = EXCLUDED.related_song_slug,
      related_worksheet_slugs = EXCLUDED.related_worksheet_slugs,
      status = EXCLUDED.status,
      publish_at = EXCLUDED.publish_at,
      published_at = COALESCE(mini_books.published_at, EXCLUDED.published_at),
      updated_at = NOW()
    RETURNING *
  `;
  return mapMiniBookRow(rows[0] as Record<string, unknown>);
}

export async function dbDeleteMiniBook(slug: string): Promise<boolean> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM mini_books
    WHERE slug = ${slug}
    RETURNING slug
  `;
  return rows.length > 0;
}

export async function dbListDueMiniBooks(): Promise<
  Array<{ slug: string; relatedSongSlug: string | null }>
> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT slug, related_song_slug
    FROM mini_books
    WHERE status = 'scheduled'
      AND published_at IS NULL
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
    ORDER BY publish_at ASC
  `;
  return rows.map((r) => ({
    slug: String(r.slug),
    relatedSongSlug: r.related_song_slug ? String(r.related_song_slug) : null,
  }));
}

export async function dbPublishMiniBookIfDue(slug: string): Promise<MiniBookRecord | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE mini_books
    SET status = 'published',
        published_at = NOW(),
        updated_at = NOW()
    WHERE slug = ${slug}
      AND status = 'scheduled'
      AND published_at IS NULL
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
    RETURNING *
  `;
  if (rows.length === 0) return null;
  return mapMiniBookRow(rows[0] as Record<string, unknown>);
}

export async function dbIncrementMiniBookDownload(slug: string): Promise<void> {
  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    UPDATE mini_books
    SET download_count = download_count + 1
    WHERE slug = ${slug}
  `;
}

function parseJsonSteps(val: unknown): LessonPlanStep[] {
  let raw = val;
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch {
      return [];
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

function parseJsonFaqs(val: unknown): LessonPlanFaq[] {
  let raw = val;
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch {
      return [];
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

function mapLessonPlanRow(row: Record<string, unknown>): LessonPlanRecord {
  const toIsoOrNull = (val: unknown): string | null =>
    val ? new Date(val as string | Date).toISOString() : null;
  const parseJsonStringArray = (val: unknown): string[] =>
    Array.isArray(val) ? val.map((x) => String(x)).filter(Boolean) : [];

  const rawStatus = String(row.status || 'draft');
  const status: LessonPlanStatus =
    rawStatus === 'published' || rawStatus === 'scheduled' ? rawStatus : 'draft';

  return {
    id: String(row.id || row.slug),
    slug: String(row.slug),
    title: String(row.title || ''),
    seoTitle: String(row.seo_title || ''),
    metaDescription: String(row.meta_description || ''),
    summary: String(row.summary || ''),
    theme: String(row.theme || ''),
    ageRange: String(row.age_range || '3–6'),
    durationMinutes:
      typeof row.duration_minutes === 'number' && Number.isFinite(row.duration_minutes)
        ? row.duration_minutes
        : Number(row.duration_minutes) || 30,
    level: String(row.level || 'Beginner'),
    prepTime: String(row.prep_time || '5 min'),
    objectives: parseJsonStringArray(row.objectives),
    vocabulary: parseVocabularyInput(row.vocabulary),
    sentenceFrames: parseJsonStringArray(row.sentence_frames),
    materials: parseJsonStringArray(row.materials),
    steps: parseJsonSteps(row.steps),
    teacherTips: String(row.teacher_tips || ''),
    differentiation: row.differentiation ? String(row.differentiation) : null,
    faqs: parseJsonFaqs(row.faqs),
    pdfUrl: row.pdf_url ? String(row.pdf_url) : null,
    pdfUrlA4: row.pdf_url_a4 ? String(row.pdf_url_a4) : null,
    coverImage: row.cover_image ? String(row.cover_image) : null,
    previewImage: row.preview_image ? String(row.preview_image) : null,
    pinterestPin: row.pinterest_pin ? String(row.pinterest_pin) : null,
    relatedSongSlug: row.related_song_slug ? String(row.related_song_slug) : null,
    relatedMiniBookSlug: row.related_mini_book_slug ? String(row.related_mini_book_slug) : null,
    relatedWorksheetSlugs: parseJsonStringArray(row.related_worksheet_slugs),
    relatedToolSlugs: parseJsonStringArray(row.related_tool_slugs),
    status,
    publishAt: toIsoOrNull(row.publish_at),
    publishedAt: toIsoOrNull(row.published_at),
    author: 'KinderESL Teaching Team',
    downloadCount: Number(row.download_count) || 0,
    createdAt: toIsoOrNull(row.created_at) || new Date().toISOString(),
    updatedAt: toIsoOrNull(row.updated_at) || new Date().toISOString(),
  };
}

export async function dbListLessonPlans(options?: {
  publishedOnly?: boolean;
  status?: string;
  theme?: string;
}): Promise<LessonPlanRecord[]> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const publishedOnly = Boolean(options?.publishedOnly);

  const rows = publishedOnly
    ? await sql`
        SELECT * FROM lesson_plans
        WHERE status = 'published' AND published_at IS NOT NULL
        ORDER BY published_at DESC, created_at DESC
      `
    : await sql`
        SELECT * FROM lesson_plans
        ORDER BY updated_at DESC, created_at DESC
      `;

  let list = rows.map((r) => mapLessonPlanRow(r as Record<string, unknown>));
  if (options?.status && !publishedOnly) {
    list = list.filter((item) => item.status === options.status);
  }
  if (options?.theme) {
    const t = options.theme.trim().toLowerCase();
    list = list.filter((item) => item.theme.trim().toLowerCase() === t);
  }
  return list;
}

export async function dbGetLessonPlanBySlug(slug: string): Promise<LessonPlanRecord | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM lesson_plans
    WHERE slug = ${slug}
    LIMIT 1
  `;
  if (rows.length === 0) return null;
  return mapLessonPlanRow(rows[0] as Record<string, unknown>);
}

export async function dbListPublishedLessonPlansBySong(
  songSlug: string
): Promise<LessonPlanRecord[]> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM lesson_plans
    WHERE status = 'published'
      AND published_at IS NOT NULL
      AND related_song_slug = ${songSlug}
    ORDER BY published_at DESC
  `;
  return rows.map((r) => mapLessonPlanRow(r as Record<string, unknown>));
}

export async function dbListPublishedLessonPlansByMiniBook(
  miniBookSlug: string
): Promise<LessonPlanRecord[]> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM lesson_plans
    WHERE status = 'published'
      AND published_at IS NOT NULL
      AND related_mini_book_slug = ${miniBookSlug}
    ORDER BY published_at DESC
  `;
  return rows.map((r) => mapLessonPlanRow(r as Record<string, unknown>));
}

export async function dbUpsertLessonPlan(
  input: Omit<LessonPlanRecord, 'createdAt' | 'updatedAt' | 'downloadCount' | 'author'>
): Promise<LessonPlanRecord> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const id = input.id?.trim() || input.slug;

  const rows = await sql`
    INSERT INTO lesson_plans (
      id,
      slug,
      title,
      seo_title,
      meta_description,
      summary,
      theme,
      age_range,
      duration_minutes,
      level,
      prep_time,
      objectives,
      vocabulary,
      sentence_frames,
      materials,
      steps,
      teacher_tips,
      differentiation,
      faqs,
      pdf_url,
      pdf_url_a4,
      cover_image,
      preview_image,
      pinterest_pin,
      related_song_slug,
      related_mini_book_slug,
      related_worksheet_slugs,
      related_tool_slugs,
      status,
      publish_at,
      published_at,
      updated_at
    )
    VALUES (
      ${id},
      ${input.slug},
      ${input.title},
      ${input.seoTitle || ''},
      ${input.metaDescription || ''},
      ${input.summary || ''},
      ${input.theme || ''},
      ${input.ageRange || '3–6'},
      ${input.durationMinutes || 30},
      ${input.level || 'Beginner'},
      ${input.prepTime || '5 min'},
      ${JSON.stringify(input.objectives || [])}::jsonb,
      ${JSON.stringify(input.vocabulary || [])}::jsonb,
      ${JSON.stringify(input.sentenceFrames || [])}::jsonb,
      ${JSON.stringify(input.materials || [])}::jsonb,
      ${JSON.stringify(input.steps || [])}::jsonb,
      ${input.teacherTips || ''},
      ${input.differentiation || null},
      ${JSON.stringify(input.faqs || [])}::jsonb,
      ${input.pdfUrl || null},
      ${input.pdfUrlA4 || null},
      ${input.coverImage || null},
      ${input.previewImage || null},
      ${input.pinterestPin || null},
      ${input.relatedSongSlug || null},
      ${input.relatedMiniBookSlug || null},
      ${JSON.stringify(input.relatedWorksheetSlugs || [])}::jsonb,
      ${JSON.stringify(input.relatedToolSlugs || [])}::jsonb,
      ${input.status},
      ${input.publishAt ? new Date(input.publishAt) : null},
      ${input.publishedAt ? new Date(input.publishedAt) : null},
      NOW()
    )
    ON CONFLICT (slug) DO UPDATE SET
      title = EXCLUDED.title,
      seo_title = EXCLUDED.seo_title,
      meta_description = EXCLUDED.meta_description,
      summary = EXCLUDED.summary,
      theme = EXCLUDED.theme,
      age_range = EXCLUDED.age_range,
      duration_minutes = EXCLUDED.duration_minutes,
      level = EXCLUDED.level,
      prep_time = EXCLUDED.prep_time,
      objectives = EXCLUDED.objectives,
      vocabulary = EXCLUDED.vocabulary,
      sentence_frames = EXCLUDED.sentence_frames,
      materials = EXCLUDED.materials,
      steps = EXCLUDED.steps,
      teacher_tips = EXCLUDED.teacher_tips,
      differentiation = EXCLUDED.differentiation,
      faqs = EXCLUDED.faqs,
      pdf_url = EXCLUDED.pdf_url,
      pdf_url_a4 = EXCLUDED.pdf_url_a4,
      cover_image = EXCLUDED.cover_image,
      preview_image = EXCLUDED.preview_image,
      pinterest_pin = EXCLUDED.pinterest_pin,
      related_song_slug = EXCLUDED.related_song_slug,
      related_mini_book_slug = EXCLUDED.related_mini_book_slug,
      related_worksheet_slugs = EXCLUDED.related_worksheet_slugs,
      related_tool_slugs = EXCLUDED.related_tool_slugs,
      status = EXCLUDED.status,
      publish_at = EXCLUDED.publish_at,
      published_at = COALESCE(lesson_plans.published_at, EXCLUDED.published_at),
      updated_at = NOW()
    RETURNING *
  `;
  return mapLessonPlanRow(rows[0] as Record<string, unknown>);
}

export async function dbDeleteLessonPlan(slug: string): Promise<boolean> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM lesson_plans
    WHERE slug = ${slug}
    RETURNING slug
  `;
  return rows.length > 0;
}

export async function dbListDueLessonPlans(): Promise<
  Array<{ slug: string; relatedSongSlug: string | null; relatedMiniBookSlug: string | null }>
> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT slug, related_song_slug, related_mini_book_slug
    FROM lesson_plans
    WHERE status = 'scheduled'
      AND published_at IS NULL
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
    ORDER BY publish_at ASC
  `;
  return rows.map((r) => ({
    slug: String(r.slug),
    relatedSongSlug: r.related_song_slug ? String(r.related_song_slug) : null,
    relatedMiniBookSlug: r.related_mini_book_slug ? String(r.related_mini_book_slug) : null,
  }));
}

export async function dbPublishLessonPlanIfDue(slug: string): Promise<LessonPlanRecord | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE lesson_plans
    SET status = 'published',
        published_at = NOW(),
        updated_at = NOW()
    WHERE slug = ${slug}
      AND status = 'scheduled'
      AND published_at IS NULL
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
    RETURNING *
  `;
  if (rows.length === 0) return null;
  return mapLessonPlanRow(rows[0] as Record<string, unknown>);
}

export async function dbIncrementLessonPlanDownload(slug: string): Promise<void> {
  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    UPDATE lesson_plans
    SET download_count = download_count + 1
    WHERE slug = ${slug}
  `;
}

function mapThemePackRow(row: Record<string, unknown>): ThemePackRecord {
  const toIsoOrNull = (val: unknown): string | null =>
    val ? new Date(val as string | Date).toISOString() : null;
  const toStrArray = (val: unknown): string[] =>
    Array.isArray(val) ? val.map((x) => String(x)).filter(Boolean) : [];

  const rawStatus = String(row.status || 'draft');
  const status: ThemePackStatus =
    rawStatus === 'published' || rawStatus === 'scheduled' ? rawStatus : 'draft';

  return {
    id: String(row.id || row.slug),
    slug: String(row.slug),
    title: String(row.title || ''),
    seoTitle: String(row.seo_title || ''),
    metaDescription: String(row.meta_description || ''),
    summary: String(row.summary || ''),
    theme: String(row.theme || ''),
    ageRange: String(row.age_range || '3–6'),
    level: String(row.level || 'Beginner'),
    durationLabel: String(row.duration_label || '1 Week / 5 Lessons'),
    prepTime: String(row.prep_time || '5 min'),
    whatIsInside: toStrArray(row.what_is_inside),
    howToUse: String(row.how_to_use || ''),
    vocabulary: parseVocabularyInput(row.vocabulary),
    teacherTips: String(row.teacher_tips || ''),
    faqs: parseJsonFaqs(row.faqs),
    relatedLessonPlanSlugs: toStrArray(row.related_lesson_plan_slugs),
    relatedWorksheetSlugs: toStrArray(row.related_worksheet_slugs),
    relatedMiniBookSlugs: toStrArray(row.related_mini_book_slugs),
    relatedSongSlugs: toStrArray(row.related_song_slugs),
    relatedToolSlugs: toStrArray(row.related_tool_slugs),
    relatedGameSlugs: toStrArray(row.related_game_slugs),
    relatedListenSlugs: toStrArray(row.related_listen_slugs),
    packPdfUrl: row.pack_pdf_url ? String(row.pack_pdf_url) : null,
    packPdfA4Url: row.pack_pdf_a4_url ? String(row.pack_pdf_a4_url) : null,
    pdfPageCount:
      row.pdf_page_count !== null && row.pdf_page_count !== undefined && Number.isFinite(Number(row.pdf_page_count))
        ? Number(row.pdf_page_count)
        : null,
    bundledWorksheetCount:
      row.bundled_worksheet_count !== null &&
      row.bundled_worksheet_count !== undefined &&
      Number.isFinite(Number(row.bundled_worksheet_count))
        ? Number(row.bundled_worksheet_count)
        : null,
    bundledWorksheetSlugs: toStrArray(row.bundled_worksheet_slugs),
    coverImageUrl: row.cover_image_url ? String(row.cover_image_url) : null,
    previewImageUrl: row.preview_image_url ? String(row.preview_image_url) : null,
    pinterestPinUrl: row.pinterest_pin_url ? String(row.pinterest_pin_url) : null,
    isAllFree: row.is_all_free === undefined || row.is_all_free === null ? true : Boolean(row.is_all_free),
    status,
    publishAt: toIsoOrNull(row.publish_at),
    publishedAt: toIsoOrNull(row.published_at),
    author: 'KinderESL Teaching Team',
    downloadCount: Number(row.download_count) || 0,
    createdAt: toIsoOrNull(row.created_at) || new Date().toISOString(),
    updatedAt: toIsoOrNull(row.updated_at) || new Date().toISOString(),
  };
}

export async function dbListThemePacks(options?: {
  publishedOnly?: boolean;
  status?: string;
  theme?: string;
}): Promise<ThemePackRecord[]> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const publishedOnly = Boolean(options?.publishedOnly);

  const rows = publishedOnly
    ? await sql`
        SELECT * FROM theme_packs
        WHERE status = 'published' AND published_at IS NOT NULL
        ORDER BY published_at DESC, created_at DESC
      `
    : await sql`
        SELECT * FROM theme_packs
        ORDER BY updated_at DESC, created_at DESC
      `;

  let list = rows.map((r) => mapThemePackRow(r as Record<string, unknown>));
  if (options?.status && !publishedOnly) {
    list = list.filter((item) => item.status === options.status);
  }
  if (options?.theme) {
    const t = options.theme.trim().toLowerCase();
    list = list.filter((item) => item.theme.trim().toLowerCase() === t);
  }
  return list;
}

export async function dbGetThemePackBySlug(slug: string): Promise<ThemePackRecord | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM theme_packs
    WHERE slug = ${slug}
    LIMIT 1
  `;
  if (rows.length === 0) return null;
  return mapThemePackRow(rows[0] as Record<string, unknown>);
}

export async function dbUpsertThemePack(
  input: Omit<ThemePackRecord, 'createdAt' | 'updatedAt' | 'downloadCount' | 'author'>
): Promise<ThemePackRecord> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const id = input.id?.trim() || input.slug;

  const rows = await sql`
    INSERT INTO theme_packs (
      id,
      slug,
      title,
      seo_title,
      meta_description,
      summary,
      theme,
      age_range,
      level,
      duration_label,
      prep_time,
      what_is_inside,
      how_to_use,
      vocabulary,
      teacher_tips,
      faqs,
      related_lesson_plan_slugs,
      related_worksheet_slugs,
      related_mini_book_slugs,
      related_song_slugs,
      related_tool_slugs,
      related_game_slugs,
      related_listen_slugs,
      pack_pdf_url,
      pack_pdf_a4_url,
      pdf_page_count,
      bundled_worksheet_count,
      bundled_worksheet_slugs,
      cover_image_url,
      preview_image_url,
      pinterest_pin_url,
      is_all_free,
      status,
      publish_at,
      published_at,
      updated_at
    )
    VALUES (
      ${id},
      ${input.slug},
      ${input.title},
      ${input.seoTitle || ''},
      ${input.metaDescription || ''},
      ${input.summary || ''},
      ${input.theme || ''},
      ${input.ageRange || '3–6'},
      ${input.level || 'Beginner'},
      ${input.durationLabel || '1 Week / 5 Lessons'},
      ${input.prepTime || '5 min'},
      ${JSON.stringify(input.whatIsInside || [])}::jsonb,
      ${input.howToUse || ''},
      ${JSON.stringify(input.vocabulary || [])}::jsonb,
      ${input.teacherTips || ''},
      ${JSON.stringify(input.faqs || [])}::jsonb,
      ${JSON.stringify(input.relatedLessonPlanSlugs || [])}::jsonb,
      ${JSON.stringify(input.relatedWorksheetSlugs || [])}::jsonb,
      ${JSON.stringify(input.relatedMiniBookSlugs || [])}::jsonb,
      ${JSON.stringify(input.relatedSongSlugs || [])}::jsonb,
      ${JSON.stringify(input.relatedToolSlugs || [])}::jsonb,
      ${JSON.stringify(input.relatedGameSlugs || [])}::jsonb,
      ${JSON.stringify(input.relatedListenSlugs || [])}::jsonb,
      ${input.packPdfUrl || null},
      ${input.packPdfA4Url || null},
      ${input.pdfPageCount ?? null},
      ${input.bundledWorksheetCount ?? null},
      ${JSON.stringify(input.bundledWorksheetSlugs || [])}::jsonb,
      ${input.coverImageUrl || null},
      ${input.previewImageUrl || null},
      ${input.pinterestPinUrl || null},
      ${input.isAllFree},
      ${input.status},
      ${input.publishAt ? new Date(input.publishAt) : null},
      ${input.publishedAt ? new Date(input.publishedAt) : null},
      NOW()
    )
    ON CONFLICT (slug) DO UPDATE SET
      title = EXCLUDED.title,
      seo_title = EXCLUDED.seo_title,
      meta_description = EXCLUDED.meta_description,
      summary = EXCLUDED.summary,
      theme = EXCLUDED.theme,
      age_range = EXCLUDED.age_range,
      level = EXCLUDED.level,
      duration_label = EXCLUDED.duration_label,
      prep_time = EXCLUDED.prep_time,
      what_is_inside = EXCLUDED.what_is_inside,
      how_to_use = EXCLUDED.how_to_use,
      vocabulary = EXCLUDED.vocabulary,
      teacher_tips = EXCLUDED.teacher_tips,
      faqs = EXCLUDED.faqs,
      related_lesson_plan_slugs = EXCLUDED.related_lesson_plan_slugs,
      related_worksheet_slugs = EXCLUDED.related_worksheet_slugs,
      related_mini_book_slugs = EXCLUDED.related_mini_book_slugs,
      related_song_slugs = EXCLUDED.related_song_slugs,
      related_tool_slugs = EXCLUDED.related_tool_slugs,
      related_game_slugs = EXCLUDED.related_game_slugs,
      related_listen_slugs = EXCLUDED.related_listen_slugs,
      pack_pdf_url = EXCLUDED.pack_pdf_url,
      pack_pdf_a4_url = EXCLUDED.pack_pdf_a4_url,
      pdf_page_count = EXCLUDED.pdf_page_count,
      bundled_worksheet_count = EXCLUDED.bundled_worksheet_count,
      bundled_worksheet_slugs = EXCLUDED.bundled_worksheet_slugs,
      cover_image_url = EXCLUDED.cover_image_url,
      preview_image_url = EXCLUDED.preview_image_url,
      pinterest_pin_url = EXCLUDED.pinterest_pin_url,
      is_all_free = EXCLUDED.is_all_free,
      status = EXCLUDED.status,
      publish_at = EXCLUDED.publish_at,
      published_at = COALESCE(theme_packs.published_at, EXCLUDED.published_at),
      updated_at = NOW()
    RETURNING *
  `;
  return mapThemePackRow(rows[0] as Record<string, unknown>);
}

export async function dbDeleteThemePack(slug: string): Promise<boolean> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM theme_packs
    WHERE slug = ${slug}
    RETURNING slug
  `;
  return rows.length > 0;
}

export async function dbListDueThemePacks(): Promise<Array<{ slug: string }>> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT slug
    FROM theme_packs
    WHERE status = 'scheduled'
      AND published_at IS NULL
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
    ORDER BY publish_at ASC
  `;
  return rows.map((r) => ({ slug: String(r.slug) }));
}

export async function dbPublishThemePackIfDue(slug: string): Promise<ThemePackRecord | null> {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE theme_packs
    SET status = 'published',
        published_at = NOW(),
        updated_at = NOW()
    WHERE slug = ${slug}
      AND status = 'scheduled'
      AND published_at IS NULL
      AND publish_at IS NOT NULL
      AND publish_at <= NOW()
    RETURNING *
  `;
  if (rows.length === 0) return null;
  return mapThemePackRow(rows[0] as Record<string, unknown>);
}

export async function dbIncrementThemePackDownload(slug: string): Promise<void> {
  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    UPDATE theme_packs
    SET download_count = download_count + 1
    WHERE slug = ${slug}
  `;
}
