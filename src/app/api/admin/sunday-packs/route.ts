import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import {
  dbListSundayPacks,
  dbUpdateSundayPackSendAt,
  dbUpsertSundayPack,
  isDatabaseConfigured,
  type SundayPackItem,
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
      intro: typeof body.intro === 'string' ? body.intro : null,
      thankYouNote: typeof body.thankYouNote === 'string' ? body.thankYouNote : null,
      theme: typeof body.theme === 'string' ? body.theme : null,
      pdfUrl,
      pdfUrlA4: typeof body.pdfUrlA4 === 'string' ? body.pdfUrlA4 : null,
      coverImageUrl: typeof body.coverImageUrl === 'string' ? body.coverImageUrl : null,
      items: Array.isArray(body.items) ? (body.items as SundayPackItem[]) : [],
      pages: Number(body.pages) || 1,
      ages: typeof body.ages === 'string' ? body.ages : 'Ages 3–6',
      publishAt: typeof body.publishAt === 'string' ? body.publishAt : null,
      sendAt: typeof body.sendAt === 'string' ? body.sendAt : null,
      status,
    });

    revalidateTag('sunday-packs', 'max');
    revalidatePath('/sunday-packs');
    revalidatePath(`/sunday-packs/${pack.slug}`);
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ ok: true, pack }, { headers: access.headers });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Sunday Pack kaydedilemedi.' },
      { status: 500, headers: access.headers }
    );
  }
}

export async function PATCH(request: Request) {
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
  const sendAt = typeof body.sendAt === 'string' ? body.sendAt.trim() : '';
  if (!slug || !sendAt || !Number.isFinite(Date.parse(sendAt))) {
    return NextResponse.json(
      { error: 'Geçerli slug ve sendAt ISO tarihi zorunludur.' },
      { status: 400, headers: access.headers }
    );
  }

  try {
    const pack = await dbUpdateSundayPackSendAt(slug, new Date(sendAt).toISOString());
    if (!pack) {
      return NextResponse.json(
        { error: 'Sunday Pack bulunamadı.' },
        { status: 404, headers: access.headers }
      );
    }
    revalidateTag('sunday-packs', 'max');
    return NextResponse.json({ ok: true, pack }, { headers: access.headers });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'send_at güncellenemedi.' },
      { status: 500, headers: access.headers }
    );
  }
}
