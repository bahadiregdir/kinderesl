import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import {
  dbDeleteLessonPlan,
  dbGetLessonPlanBySlug,
  isDatabaseConfigured,
} from '@/lib/db';
import { revalidateLessonPlans } from '@/lib/revalidation';
import {
  LessonPlanValidationError,
  parseLessonPlanRequest,
  upsertLessonPlanFromInput,
} from '@/lib/lesson-plan-service';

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
    const lessonPlan = await dbGetLessonPlanBySlug(slug);
    if (!lessonPlan) {
      return NextResponse.json(
        { error: 'Lesson plan not found' },
        { status: 404, headers: access.headers }
      );
    }
    return NextResponse.json({ lessonPlan }, { status: 200, headers: access.headers });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to load lesson plan';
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
    const { fields, formData } = await parseLessonPlanRequest(request);
    const { lessonPlan } = await upsertLessonPlanFromInput({
      fields,
      formData,
      upsert: true,
      forcedSlug: slug,
      isPatch: true,
    });
    revalidateLessonPlans(slug, {
      songSlug: lessonPlan.relatedSongSlug,
      miniBookSlug: lessonPlan.relatedMiniBookSlug,
    });
    return NextResponse.json({ ok: true, lessonPlan }, { status: 200, headers: access.headers });
  } catch (err) {
    if (err instanceof LessonPlanValidationError) {
      return NextResponse.json(
        { error: err.message, fields: err.fields },
        { status: err.statusCode, headers: access.headers }
      );
    }
    const msg = err instanceof Error ? err.message : 'Failed to update lesson plan';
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
    const existing = await dbGetLessonPlanBySlug(slug);
    const deleted = await dbDeleteLessonPlan(slug);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Lesson plan not found' },
        { status: 404, headers: access.headers }
      );
    }
    revalidateLessonPlans(slug, {
      songSlug: existing?.relatedSongSlug,
      miniBookSlug: existing?.relatedMiniBookSlug,
    });
    return NextResponse.json({ ok: true, deleted: slug }, { status: 200, headers: access.headers });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to delete lesson plan';
    return NextResponse.json({ error: msg }, { status: 500, headers: access.headers });
  }
}
