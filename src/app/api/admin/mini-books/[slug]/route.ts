import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import {
  dbDeleteMiniBook,
  dbGetMiniBookBySlug,
  isDatabaseConfigured,
} from '@/lib/db';
import { revalidateMiniBooks } from '@/lib/revalidation';
import {
  MiniBookValidationError,
  parseMiniBookRequest,
  upsertMiniBookFromInput,
} from '@/lib/mini-book-service';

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
    const miniBook = await dbGetMiniBookBySlug(slug);
    if (!miniBook) {
      return NextResponse.json(
        { error: 'Mini book not found' },
        { status: 404, headers: access.headers }
      );
    }
    return NextResponse.json({ miniBook }, { status: 200, headers: access.headers });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to load mini book';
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
    const { fields, formData } = await parseMiniBookRequest(request);
    const { miniBook } = await upsertMiniBookFromInput({
      fields,
      formData,
      upsert: true,
      forcedSlug: slug,
      isPatch: true,
    });
    revalidateMiniBooks(slug, miniBook.relatedSongSlug);
    return NextResponse.json({ ok: true, miniBook }, { status: 200, headers: access.headers });
  } catch (err) {
    if (err instanceof MiniBookValidationError) {
      return NextResponse.json(
        { error: err.message, fields: err.fields },
        { status: err.statusCode, headers: access.headers }
      );
    }
    const msg = err instanceof Error ? err.message : 'Failed to update mini book';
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
    const existing = await dbGetMiniBookBySlug(slug);
    const deleted = await dbDeleteMiniBook(slug);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Mini book not found' },
        { status: 404, headers: access.headers }
      );
    }
    revalidateMiniBooks(slug, existing?.relatedSongSlug);
    return NextResponse.json({ ok: true, deleted: slug }, { status: 200, headers: access.headers });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to delete mini book';
    return NextResponse.json({ error: msg }, { status: 500, headers: access.headers });
  }
}
