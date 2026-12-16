import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import {
  dbDeleteSong,
  dbGetSongBySlug,
  isDatabaseConfigured,
} from '@/lib/db';
import { revalidateSongs } from '@/lib/revalidation';
import { SongValidationError, upsertSongFromBody } from '@/lib/song-service';

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: RouteContext) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database not configured' },
      { status: 503, headers: access.headers }
    );
  }

  const { slug } = await context.params;
  try {
    const song = await dbGetSongBySlug(slug);
    if (!song) {
      return NextResponse.json(
        { error: 'Song not found' },
        { status: 404, headers: access.headers }
      );
    }
    return NextResponse.json({ song }, { status: 200, headers: access.headers });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch song';
    return NextResponse.json({ error: msg }, { status: 500, headers: access.headers });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database not configured' },
      { status: 503, headers: access.headers }
    );
  }

  const { slug } = await context.params;
  try {
    const existing = await dbGetSongBySlug(slug);
    if (!existing) {
      return NextResponse.json(
        { error: 'Song not found' },
        { status: 404, headers: access.headers }
      );
    }

    const patchBody = (await request.json()) as Record<string, unknown>;
    const merged: Record<string, unknown> = {
      ...existing,
      ...patchBody,
      slug, // keep URL slug authoritative
    };

    const { song } = await upsertSongFromBody(merged, { upsert: true });
    revalidateSongs(slug);
    return NextResponse.json({ ok: true, song }, { status: 200, headers: access.headers });
  } catch (err) {
    if (err instanceof SongValidationError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.statusCode, headers: access.headers }
      );
    }
    const msg = err instanceof Error ? err.message : 'Failed to update song';
    return NextResponse.json({ error: msg }, { status: 500, headers: access.headers });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database not configured' },
      { status: 503, headers: access.headers }
    );
  }

  const { slug } = await context.params;
  try {
    const deleted = await dbDeleteSong(slug);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Song not found' },
        { status: 404, headers: access.headers }
      );
    }
    revalidateSongs(slug);
    return NextResponse.json({ ok: true, deleted: slug }, { status: 200, headers: access.headers });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to delete song';
    return NextResponse.json({ error: msg }, { status: 500, headers: access.headers });
  }
}
