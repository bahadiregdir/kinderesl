import { NextResponse } from 'next/server';
import { MOBILE_TRACING_CATALOG } from '@/lib/mobile-tracing-catalog';

/**
 * Public catalog endpoint for the KinderESL Tracing mobile app.
 */
export async function GET() {
  return NextResponse.json(MOBILE_TRACING_CATALOG, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
