import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import { dbGetSessionDetail, isDatabaseConfigured } from '@/lib/db';

export async function GET(
  request: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Veritabanı bağlantısı yapılandırılmamış.' },
      { status: 503, headers: access.headers }
    );
  }

  const { sessionId } = await context.params;
  const decodedId = decodeURIComponent(sessionId || '').trim();
  if (!decodedId) {
    return NextResponse.json(
      { error: 'Geçersiz oturum kimliği.' },
      { status: 400, headers: access.headers }
    );
  }

  try {
    const session = await dbGetSessionDetail(decodedId);
    if (!session.found) {
      return NextResponse.json(
        { error: 'Bu oturum ID için kayıt bulunamadı.', session },
        { status: 404, headers: access.headers }
      );
    }
    return NextResponse.json(
      { session, databaseConfigured: true },
      { headers: access.headers }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : 'Oturum detayı yüklenemedi.',
      },
      { status: 500, headers: access.headers }
    );
  }
}
