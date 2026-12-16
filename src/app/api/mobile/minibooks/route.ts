import { NextResponse } from 'next/server';
import { MOBILE_MINIBOOKS_CATALOG } from '@/lib/mobile-minibooks-catalog';

export async function GET() {
  return NextResponse.json(MOBILE_MINIBOOKS_CATALOG, {
    headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
  });
}
