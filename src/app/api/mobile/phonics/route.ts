import { NextResponse } from 'next/server';
import { MOBILE_PHONICS_CATALOG } from '@/lib/mobile-phonics-catalog';

/**
 * Public catalog endpoint for the KinderESL Phonics (CVC) mobile app.
 */
export async function GET() {
  return NextResponse.json(MOBILE_PHONICS_CATALOG, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
