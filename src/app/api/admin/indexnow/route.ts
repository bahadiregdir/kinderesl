import { NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/admin-api-guard';
import { submitIndexNowUrls } from '@/lib/indexnow';
import { getSiteUrl } from '@/config/site';

export async function POST(request: Request) {
  const access = await requireAdminApiAccess(request);
  if (!access.authorized) return access.response;

  let urls: string[] = [];
  try {
    const body = (await request.json().catch(() => ({}))) as { urls?: unknown };
    if (Array.isArray(body.urls)) {
      urls = body.urls.map(String);
    }
  } catch {
    urls = [];
  }

  if (urls.length === 0) {
    const siteUrl = getSiteUrl().replace(/\/+$/, '');
    try {
      const xml = await (await fetch(`${siteUrl}/sitemap.xml`, { cache: 'no-store' })).text();
      urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    } catch {
      return NextResponse.json(
        { error: 'Could not read sitemap.xml' },
        { status: 500, headers: access.headers }
      );
    }
  }

  const result = await submitIndexNowUrls(urls);
  return NextResponse.json(result, {
    status: result.ok ? 200 : 502,
    headers: access.headers,
  });
}
