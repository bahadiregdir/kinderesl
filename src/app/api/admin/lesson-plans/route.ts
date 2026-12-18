import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import { dbListLessonPlans, isDatabaseConfigured } from '@/lib/db';
import {
  LessonPlanValidationError,
  parseLessonPlanRequest,
  upsertLessonPlanFromInput,
} from '@/lib/lesson-plan-service';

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
    const lessonPlans = await dbListLessonPlans({
      publishedOnly: false,
      status,
      theme,
    });
    return NextResponse.json(
      { count: lessonPlans.length, lessonPlans },
      { status: 200, headers: access.headers }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to load lesson plans';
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
    const { fields, formData } = await parseLessonPlanRequest(request);

    const { lessonPlan, created } = await upsertLessonPlanFromInput({
      fields,
      formData,
      upsert,
    });

    return NextResponse.json(
      { ok: true, created, lessonPlan },
      { status: created ? 201 : 200, headers: access.headers }
    );
  } catch (err) {
    if (err instanceof LessonPlanValidationError) {
      return NextResponse.json(
        { error: err.message, fields: err.fields },
        { status: err.statusCode, headers: access.headers }
      );
    }
    const msg = err instanceof Error ? err.message : 'Failed to save lesson plan';
    return NextResponse.json({ error: msg }, { status: 500, headers: access.headers });
  }
}
