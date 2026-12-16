import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import { dbListSongs, isDatabaseConfigured } from '@/lib/db';
import { SongValidationError, upsertSongFromBody } from '@/lib/song-service';

export async function GET(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database not configured' },
      { status: 503, headers: access.headers }
    );
  }

  try {
    const songs = await dbListSongs({ publishedOnly: false });
    return NextResponse.json(
      { count: songs.length, songs },
      { status: 200, headers: access.headers }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to load songs';
    return NextResponse.json({ error: msg }, { status: 500, headers: access.headers });
  }
}

export async function POST(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database not configured' },
      { status: 503, headers: access.headers }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const upsert = searchParams.get('upsert') === 'true';
    const body = (await request.json()) as Record<string, unknown>;

    const { song, created } = await upsertSongFromBody(body, { upsert });
    return NextResponse.json(
      { ok: true, created, song },
      { status: created ? 201 : 200, headers: access.headers }
    );
  } catch (err) {
    if (err instanceof SongValidationError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.statusCode, headers: access.headers }
      );
    }
    const msg = err instanceof Error ? err.message : 'Failed to save song';
    return NextResponse.json({ error: msg }, { status: 500, headers: access.headers });
  }
}
