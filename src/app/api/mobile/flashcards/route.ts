import { NextResponse } from 'next/server';
import { MOBILE_FLASHCARDS_CATALOG } from '@/lib/mobile-flashcards-catalog';

/**
 * Public catalog endpoint for the KinderESL Flashcards mobile app.
 * Later, this can read live lock/unlock flags and custom themes from Neon/R2
 * managed via the /admin panel.
 */
export async function GET() {
  return NextResponse.json(MOBILE_FLASHCARDS_CATALOG, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
