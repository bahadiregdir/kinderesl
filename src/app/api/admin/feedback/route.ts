import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import {
  dbDeleteFeedback,
  dbListFeedback,
  dbUpdateFeedbackStatus,
  type FeedbackStatus,
} from '@/lib/db';

export async function GET(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  try {
    const { searchParams } = new URL(request.url);
    const rawStatus = searchParams.get('status');
    const status: 'all' | FeedbackStatus =
      rawStatus === 'unresolved' || rawStatus === 'reviewed' ? rawStatus : 'all';
    const rawLimit = Number(searchParams.get('limit') || 200);
    const limit = Number.isFinite(rawLimit) ? rawLimit : 200;

    const data = await dbListFeedback({ status, limit });
    return NextResponse.json(data, { headers: access.headers });
  } catch (err) {
    console.error('[admin feedback GET]', err);
    return NextResponse.json(
      { error: 'Failed to load feedback submissions.' },
      { status: 500, headers: access.headers }
    );
  }
}

export async function PATCH(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  try {
    const body = await request.json().catch(() => null);
    const id = Number(body?.id);
    const status = body?.status;

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: 'Valid feedback id is required.' },
        { status: 400, headers: access.headers }
      );
    }
    if (status !== 'reviewed' && status !== 'unresolved') {
      return NextResponse.json(
        { error: 'Status must be "reviewed" or "unresolved".' },
        { status: 400, headers: access.headers }
      );
    }

    const updated = await dbUpdateFeedbackStatus(id, status);
    if (!updated) {
      return NextResponse.json(
        { error: 'Feedback entry not found.' },
        { status: 404, headers: access.headers }
      );
    }

    return NextResponse.json({ ok: true, id, status }, { headers: access.headers });
  } catch (err) {
    console.error('[admin feedback PATCH]', err);
    return NextResponse.json(
      { error: 'Failed to update feedback status.' },
      { status: 500, headers: access.headers }
    );
  }
}

export async function DELETE(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  try {
    const { searchParams } = new URL(request.url);
    let id = Number(searchParams.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      const body = await request.json().catch(() => null);
      id = Number(body?.id);
    }

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: 'Valid feedback id is required.' },
        { status: 400, headers: access.headers }
      );
    }

    const deleted = await dbDeleteFeedback(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Feedback entry not found.' },
        { status: 404, headers: access.headers }
      );
    }

    return NextResponse.json({ ok: true, id }, { headers: access.headers });
  } catch (err) {
    console.error('[admin feedback DELETE]', err);
    return NextResponse.json(
      { error: 'Failed to delete feedback entry.' },
      { status: 500, headers: access.headers }
    );
  }
}
