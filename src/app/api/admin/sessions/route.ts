import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import { dbGetPaginatedSessions, isDatabaseConfigured } from '@/lib/db';

const ALLOWED_DAYS = new Set([0, 1, 7, 30, 90]);

export async function GET(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Veritabanı bağlantısı yapılandırılmamış.' },
      { status: 503, headers: access.headers }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawDate = searchParams.get('date')?.trim() || '';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : undefined;
  const rawSince = searchParams.get('since')?.trim() || '';
  const sinceMs = rawSince ? Date.parse(rawSince) : NaN;
  const since = Number.isFinite(sinceMs) ? new Date(sinceMs).toISOString() : undefined;
  const rawDays = Number(searchParams.get('days') ?? '30');
  const days = since || date ? 1 : Number.isFinite(rawDays) && ALLOWED_DAYS.has(rawDays) ? rawDays : 30;
  const rawTz = Number(searchParams.get('tzOffset'));
  const tzOffset = Number.isFinite(rawTz) ? rawTz : 0;
  const hideSuspect = searchParams.get('hideSuspect') !== '0';
  const showInternal = searchParams.get('showInternal') === '1';
  const page = Math.max(1, Math.floor(Number(searchParams.get('page') ?? '1')) || 1);
  const limit = Math.min(100, Math.max(1, Math.floor(Number(searchParams.get('limit') ?? '25')) || 25));
  const onlyDownloads = searchParams.get('onlyDownloads') === '1';

  try {
    const result = await dbGetPaginatedSessions(days, {
      hideSuspect,
      showInternal,
      date,
      tzOffset,
      since,
      page,
      limit,
      onlyDownloads,
    });
    return NextResponse.json(
      { ...result, databaseConfigured: true },
      { headers: access.headers }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : 'Oturum listesi yüklenemedi.',
      },
      { status: 500, headers: access.headers }
    );
  }
}
