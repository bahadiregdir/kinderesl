import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import { dbListThemePacks, isDatabaseConfigured } from '@/lib/db';
import {
  ThemePackValidationError,
  parseThemePackRequest,
  upsertThemePackFromInput,
} from '@/lib/theme-pack-service';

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
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status')?.trim() || undefined;
    const theme = searchParams.get('theme')?.trim() || undefined;
    const themePacks = await dbListThemePacks({
      publishedOnly: false,
      status,
      theme,
    });
    return NextResponse.json(
      { count: themePacks.length, themePacks },
      { status: 200, headers: access.headers }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to load theme packs';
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
    const { fields, formData } = await parseThemePackRequest(request);

    const { themePack, created } = await upsertThemePackFromInput({
      fields,
      formData,
      upsert,
    });

    return NextResponse.json(
      { ok: true, created, themePack },
      { status: created ? 201 : 200, headers: access.headers }
    );
  } catch (err) {
    if (err instanceof ThemePackValidationError) {
      return NextResponse.json(
        { error: err.message, fields: err.fields },
        { status: err.statusCode, headers: access.headers }
      );
    }
    const msg = err instanceof Error ? err.message : 'Failed to save theme pack';
    return NextResponse.json({ error: msg }, { status: 500, headers: access.headers });
  }
}
