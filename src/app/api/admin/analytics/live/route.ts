import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import { dbGetLiveAnalytics, isDatabaseConfigured } from '@/lib/db';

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
    const live = await dbGetLiveAnalytics();
    return NextResponse.json(
      { live },
      {
        status: 200,
        headers: {
          ...access.headers,
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (err) {
    console.error('[admin/analytics/live GET]', err);
    return NextResponse.json(
      { error: 'Canlı ziyaretçi verileri yüklenemedi.' },
      { status: 500, headers: access.headers }
    );
  }
}
