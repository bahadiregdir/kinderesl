import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import {
  dbListSundayPacks,
  dbUpsertSundayPack,
  isDatabaseConfigured,
  type SundayPackStatus,
} from '@/lib/db';

const ALLOWED_STATUSES = new Set<SundayPackStatus>([
  'draft',
  'scheduled',
  'emailed',
  'published',
]);

export async function GET(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Veritabanı bağlantısı yapılandırılmamış.' },
      { status: 503, headers: access.headers }
    );
  }

  try {
    const packs = await dbListSundayPacks({ publishedOnly: false });
    return NextResponse.json({ packs }, { headers: access.headers });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Sunday Pack listesi alınamadı.' },
      { status: 500, headers: access.headers }
    );
  }
}

export async function POST(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Veritabanı bağlantısı yapılandırılmamış.' },
      { status: 503, headers: access.headers }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: 'Geçersiz JSON gövdesi.' },
      { status: 400, headers: access.headers }
    );
  }

  const slug = typeof body.slug === 'string' ? body.slug.trim() : '';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const pdfUrl = typeof body.pdfUrl === 'string' ? body.pdfUrl.trim() : '';

  if (!slug || !title || !description || !pdfUrl) {
    return NextResponse.json(
      { error: 'slug, title, description ve pdfUrl alanları zorunludur.' },
      { status: 400, headers: access.headers }
    );
  }

  const rawStatus = typeof body.status === 'string' ? body.status.trim() : 'scheduled';
  const status: SundayPackStatus = ALLOWED_STATUSES.has(rawStatus as SundayPackStatus)
    ? (rawStatus as SundayPackStatus)
    : 'scheduled';

  try {
    const pack = await dbUpsertSundayPack({
      slug,
      title,
      subtitle: typeof body.subtitle === 'string' ? body.subtitle : null,
      description,
      theme: typeof body.theme === 'string' ? body.theme : null,
      pdfUrl,
      coverImageUrl: typeof body.coverImageUrl === 'string' ? body.coverImageUrl : null,
      pages: Number(body.pages) || 1,
      ages: typeof body.ages === 'string' ? body.ages : 'Ages 3–6',
      publishAt: typeof body.publishAt === 'string' ? body.publishAt : null,
      status,
    });

    revalidatePath('/sunday-packs');
    return NextResponse.json({ ok: true, pack }, { headers: access.headers });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Sunday Pack kaydedilemedi.' },
      { status: 500, headers: access.headers }
    );
  }
}
