import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import {
  dbDeleteThemePack,
  dbGetThemePackBySlug,
  isDatabaseConfigured,
} from '@/lib/db';
import { revalidateThemePacks } from '@/lib/revalidation';
import {
  ThemePackValidationError,
  parseThemePackRequest,
  upsertThemePackFromInput,
} from '@/lib/theme-pack-service';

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
    const themePack = await dbGetThemePackBySlug(slug);
    if (!themePack) {
      return NextResponse.json(
        { error: 'Theme pack not found' },
        { status: 404, headers: access.headers }
      );
    }
    return NextResponse.json({ themePack }, { status: 200, headers: access.headers });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to load theme pack';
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
    const { fields, formData } = await parseThemePackRequest(request);
    const { themePack } = await upsertThemePackFromInput({
      fields,
      formData,
      upsert: true,
      forcedSlug: slug,
      isPatch: true,
    });
    revalidateThemePacks(slug);
    return NextResponse.json({ ok: true, themePack }, { status: 200, headers: access.headers });
  } catch (err) {
    if (err instanceof ThemePackValidationError) {
      return NextResponse.json(
        { error: err.message, fields: err.fields },
        { status: err.statusCode, headers: access.headers }
      );
    }
    const msg = err instanceof Error ? err.message : 'Failed to update theme pack';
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
    const deleted = await dbDeleteThemePack(slug);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Theme pack not found' },
        { status: 404, headers: access.headers }
      );
    }
    revalidateThemePacks(slug);
    return NextResponse.json({ ok: true, deleted: slug }, { status: 200, headers: access.headers });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to delete theme pack';
    return NextResponse.json({ error: msg }, { status: 500, headers: access.headers });
  }
}
