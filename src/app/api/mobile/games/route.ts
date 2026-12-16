import { NextResponse } from 'next/server';
import { MOBILE_GAMES_CATALOG } from '@/lib/mobile-games-catalog';

export async function GET() {
  return NextResponse.json(MOBILE_GAMES_CATALOG, {
    headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
  });
}
