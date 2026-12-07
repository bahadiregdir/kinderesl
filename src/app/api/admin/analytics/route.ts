import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import { dbGetDetailedAnalytics, isDatabaseConfigured } from '@/lib/db';

const ALLOWED_DAYS = new Set([0, 7, 30, 90]);

export async function GET(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  const { searchParams } = new URL(request.url);
  const rawDays = Number(searchParams.get('days') ?? '30');
  const days = Number.isFinite(rawDays) && ALLOWED_DAYS.has(rawDays) ? rawDays : 30;
  const hideSuspect = searchParams.get('hideSuspect') !== '0';
  const showInternal = searchParams.get('showInternal') === '1';

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Veritabanı bağlantısı yapılandırılmamış.' },
      { status: 503, headers: access.headers }
    );
  }

  try {
    const analytics = await dbGetDetailedAnalytics(days, { hideSuspect, showInternal });
    return NextResponse.json(
      {
        analytics,
        days,
        databaseConfigured: true,
      },
      {
        status: 200,
        headers: {
          ...access.headers,
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (err) {
    console.error('[admin/analytics GET]', err);
    return NextResponse.json(
      { error: 'Detaylı analiz verileri yüklenemedi.' },
      { status: 500, headers: access.headers }
    );
  }
}
