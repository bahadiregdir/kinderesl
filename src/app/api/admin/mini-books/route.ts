import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import { dbListMiniBooks, isDatabaseConfigured } from '@/lib/db';
import {
  MiniBookValidationError,
  parseMiniBookRequest,
  upsertMiniBookFromInput,
} from '@/lib/mini-book-service';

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
    const miniBooks = await dbListMiniBooks({ publishedOnly: false });
    return NextResponse.json(
      { count: miniBooks.length, miniBooks },
      { status: 200, headers: access.headers }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to load mini books';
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
    const { fields, formData } = await parseMiniBookRequest(request);

    const { miniBook, created } = await upsertMiniBookFromInput({
      fields,
      formData,
      upsert,
    });

    return NextResponse.json(
      { ok: true, created, miniBook },
      { status: created ? 201 : 200, headers: access.headers }
    );
  } catch (err) {
    if (err instanceof MiniBookValidationError) {
      return NextResponse.json(
        { error: err.message, fields: err.fields },
        { status: err.statusCode, headers: access.headers }
      );
    }
    const msg = err instanceof Error ? err.message : 'Failed to save mini book';
    return NextResponse.json({ error: msg }, { status: 500, headers: access.headers });
  }
}
