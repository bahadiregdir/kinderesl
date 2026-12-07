import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import {
  clearInternalTrafficCookie,
  hasInternalTrafficCookie,
  setInternalTrafficCookie,
} from '@/lib/admin-auth';

export async function GET(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  const isInternal = await hasInternalTrafficCookie();
  return NextResponse.json(
    { isInternal },
    { status: 200, headers: { ...access.headers, 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  await setInternalTrafficCookie();
  return NextResponse.json(
    { ok: true, isInternal: true },
    { status: 200, headers: { ...access.headers, 'Cache-Control': 'no-store' } }
  );
}

export async function DELETE(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  await clearInternalTrafficCookie();
  return NextResponse.json(
    { ok: true, isInternal: false },
    { status: 200, headers: { ...access.headers, 'Cache-Control': 'no-store' } }
  );
}
