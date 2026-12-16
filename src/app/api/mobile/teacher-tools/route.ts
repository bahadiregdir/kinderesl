import { NextResponse } from 'next/server';
import { MOBILE_TEACHER_TOOLS_CATALOG } from '@/lib/mobile-teacher-tools-catalog';

export async function GET() {
  return NextResponse.json(MOBILE_TEACHER_TOOLS_CATALOG, {
    headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
  });
}
