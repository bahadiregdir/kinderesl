import { NextResponse } from 'next/server';
import {
  extractBrowserOsFamily,
  INTERNAL_COOKIE_NAME,
  isBotRequest,
} from '@/lib/analytics-server';
import {
  dbIncrementDownload,
  dbIncrementLessonPlanDownload,
  dbIncrementMiniBookDownload,
  dbIncrementThemePackDownload,
  dbIncrementToolDownload,
  dbMarkSessionOffline,
  dbRecordDownloadEvent,
  dbRecordInteraction,
  dbRecordPageExit,
  dbRecordPageView,
  dbRecordSearch,
  dbUpsertActiveSession,
  isDatabaseConfigured,
} from '@/lib/db';

function hasInternalCookie(request: Request): boolean {
  const cookieHeader = request.headers.get('cookie') || '';
  if (!cookieHeader) return false;
  return cookieHeader
    .split(';')
    .some((part) => part.trim() === `${INTERNAL_COOKIE_NAME}=1`);
}

function normalizePath(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().split('?')[0].split('#')[0];
  if (!trimmed.startsWith('/')) return null;
  return trimmed.slice(0, 200) || '/';
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, persisted: false });
  }

  if (isBotRequest(request)) {
    return NextResponse.json({ ok: true, persisted: false });
  }

  try {
    const rawText = await request.text();
    if (!rawText) {
      return NextResponse.json({ ok: false, error: 'Empty payload' }, { status: 400 });
    }

    const body = JSON.parse(rawText) as {
      type?: string;
      slug?: string;
      query?: string;
      resultCount?: number;
      path?: string;
      referrerHost?: string | null;
      sessionId?: string;
      deviceType?: string;
      durationMs?: number;
      utmSource?: string | null;
      utmMedium?: string | null;
      paper?: string;
      color?: string;
      source?: string;
      isBot?: boolean;
      category?: string;
      action?: string;
      target?: string;
      meta?: Record<string, unknown> | null;
    };

    const rawCountryHeader = request.headers.get('x-vercel-ip-country');
    const requestCountry =
      rawCountryHeader && /^[a-zA-Z]{2}$/.test(rawCountryHeader.trim())
        ? rawCountryHeader.trim().toUpperCase()
        : null;
    const isTestTraffic =
      typeof body.utmSource === 'string' && body.utmSource.trim().toLowerCase() === 'test';
    const isInternalRequest = hasInternalCookie(request) || isTestTraffic;

    const cleanSessionId =
      typeof body.sessionId === 'string' && body.sessionId.trim()
        ? body.sessionId.trim().slice(0, 64)
        : null;

    if (
      body.type === 'interaction' &&
      (body.category === 'listen' ||
        body.category === 'game' ||
        body.category === 'song' ||
        body.category === 'classes' ||
        body.category === 'whats_new') &&
      typeof body.action === 'string' &&
      typeof body.target === 'string'
    ) {
      await dbRecordInteraction({
        category: body.category,
        action: body.action,
        target: body.target,
        meta: body.meta ?? null,
        sessionId: cleanSessionId,
        isInternal: isInternalRequest,
      });
      return NextResponse.json({ ok: true, persisted: true });
    }

    if (body.type === 'download_cta_click' && typeof body.slug === 'string') {
      const cleanSlug = body.slug.trim().toLowerCase().slice(0, 120);
      if (/^[a-z0-9-]+$/.test(cleanSlug)) {
        const cleanPaper = body.paper === 'a4' ? 'a4' : 'letter';
        const cleanColor = body.color === 'color' ? 'color' : 'bw';
        const cleanSource =
          typeof body.source === 'string' && body.source.trim()
            ? body.source.trim().toLowerCase().slice(0, 32)
            : 'page';
        await dbRecordInteraction({
          category: 'download_cta',
          action: cleanSource,
          target: cleanSlug,
          meta: { paper: cleanPaper, color: cleanColor },
          sessionId: cleanSessionId,
          isInternal: isInternalRequest,
        });
      }
      return NextResponse.json({ ok: true, persisted: true });
    }

    if (body.type === 'download' && typeof body.slug === 'string') {
      const cleanSlug = body.slug.trim().toLowerCase().slice(0, 120);
      if (/^[a-z0-9-]+$/.test(cleanSlug)) {
        const cleanPaper = body.paper === 'a4' ? 'a4' : 'letter';
        const cleanColor = body.color === 'color' ? 'color' : 'bw';
        const cleanSource =
          typeof body.source === 'string' && body.source.trim()
            ? body.source.trim().toLowerCase().slice(0, 32)
            : 'page';
        await Promise.all([
          dbIncrementDownload(cleanSlug),
          dbRecordDownloadEvent({
            slug: cleanSlug,
            paper: cleanPaper,
            variant: cleanColor,
            source: cleanSource,
            country: requestCountry,
            sessionId: cleanSessionId,
            isDirectCdn: false,
            isInternal: isInternalRequest,
          }),
        ]);
      }
      return NextResponse.json({ ok: true, persisted: true });
    }

    if (body.type === 'cdn_pdf_hit' && typeof body.slug === 'string') {
      if (body.isBot) {
        return NextResponse.json({ ok: true, persisted: false });
      }
      const cleanSlug = body.slug.trim().toLowerCase().slice(0, 120);
      if (/^[a-z0-9-]+$/.test(cleanSlug)) {
        const cleanVariant = body.color === 'color' ? 'color' : 'bw';
        const rawCfCountry =
          typeof body.meta?.country === 'string' ? body.meta.country : requestCountry;
        const cleanCountry =
          rawCfCountry && /^[a-zA-Z]{2}$/.test(rawCfCountry.trim())
            ? rawCfCountry.trim().toUpperCase()
            : null;
        await dbRecordDownloadEvent({
          slug: cleanSlug,
          paper: 'letter',
          variant: cleanVariant,
          source: 'direct_cdn',
          country: cleanCountry,
          sessionId: cleanSessionId,
          isDirectCdn: true,
          isInternal: isInternalRequest,
        });
      }
      return NextResponse.json({ ok: true, persisted: true });
    }

    if (body.type === 'tool_download' && typeof body.slug === 'string') {
      const cleanSlug = body.slug.trim().toLowerCase().slice(0, 120);
      if (/^[a-z0-9-]+$/.test(cleanSlug)) {
        await Promise.all([
          dbIncrementToolDownload(cleanSlug),
          dbRecordInteraction({
            category: 'tool_download',
            action: 'download',
            target: cleanSlug,
            sessionId: cleanSessionId,
            isInternal: hasInternalCookie(request),
          }),
        ]);
      }
      return NextResponse.json({ ok: true, persisted: true });
    }

    if (body.type === 'minibook_download' && typeof body.slug === 'string') {
      const cleanSlug = body.slug.trim().toLowerCase().slice(0, 120);
      const rawVariant = (body as Record<string, unknown>).variant;
      if (/^[a-z0-9-]+$/.test(cleanSlug)) {
        await Promise.all([
          dbIncrementMiniBookDownload(cleanSlug),
          dbRecordInteraction({
            category: 'minibook',
            action: typeof rawVariant === 'string' ? rawVariant : 'download',
            target: cleanSlug,
            sessionId: cleanSessionId,
            isInternal: hasInternalCookie(request),
          }),
        ]);
      }
      return NextResponse.json({ ok: true, persisted: true });
    }

    if (body.type === 'lesson_plan_download' && typeof body.slug === 'string') {
      const cleanSlug = body.slug.trim().toLowerCase().slice(0, 120);
      const rawVariant = (body as Record<string, unknown>).variant;
      if (/^[a-z0-9-]+$/.test(cleanSlug)) {
        await Promise.all([
          dbIncrementLessonPlanDownload(cleanSlug),
          dbRecordInteraction({
            category: 'lesson_plan',
            action: typeof rawVariant === 'string' ? rawVariant : 'download',
            target: cleanSlug,
            sessionId: cleanSessionId,
            isInternal: hasInternalCookie(request),
          }),
        ]);
      }
      return NextResponse.json({ ok: true, persisted: true });
    }

    if (
      (body.type === 'theme_pack_download' || body.type === 'theme_pack') &&
      typeof body.slug === 'string'
    ) {
      const cleanSlug = body.slug.trim().toLowerCase().slice(0, 120);
      const rawVariant = (body as Record<string, unknown>).variant;
      if (/^[a-z0-9-]+$/.test(cleanSlug)) {
        await Promise.all([
          dbIncrementThemePackDownload(cleanSlug),
          dbRecordInteraction({
            category: 'theme_pack',
            action: typeof rawVariant === 'string' ? rawVariant : 'download',
            target: cleanSlug,
            sessionId: cleanSessionId,
            isInternal: hasInternalCookie(request),
          }),
        ]);
      }
      return NextResponse.json({ ok: true, persisted: true });
    }

    if (body.type === 'search' && typeof body.query === 'string') {
      const cleanQuery = body.query.trim();
      if (cleanQuery.length >= 2) {
        await dbRecordSearch(cleanQuery, Number(body.resultCount) || 0);
      }
      return NextResponse.json({ ok: true, persisted: true });
    }

    if (body.type === 'pageview' || body.type === 'exit' || body.type === 'ping') {
      const path = normalizePath(body.path);
      const sessionId =
        typeof body.sessionId === 'string' ? body.sessionId.trim().slice(0, 64) : '';
      if (!path || !sessionId || path.startsWith('/admin') || path.startsWith('/api')) {
        return NextResponse.json({ ok: true, persisted: false });
      }

      const rawCountry = request.headers.get('x-vercel-ip-country');
      const country =
        rawCountry && /^[a-zA-Z]{2}$/.test(rawCountry.trim())
          ? rawCountry.trim().toUpperCase()
          : null;
      const rawCity = request.headers.get('x-vercel-ip-city');
      let city: string | null = null;
      if (rawCity) {
        try {
          city = decodeURIComponent(rawCity).trim().slice(0, 80) || null;
        } catch {
          city = rawCity.trim().slice(0, 80) || null;
        }
      }

      const isInternal = isInternalRequest;
      const { browserFamily, osFamily } = extractBrowserOsFamily(request);

      if (body.type === 'pageview') {
        const deviceType = body.deviceType === 'mobile' ? 'mobile' : 'desktop';
        const referrerHost =
          typeof body.referrerHost === 'string' && body.referrerHost.trim()
            ? body.referrerHost.trim().toLowerCase().slice(0, 120)
            : null;
        const utmSource =
          typeof body.utmSource === 'string' && body.utmSource.trim()
            ? body.utmSource.trim().toLowerCase().slice(0, 60)
            : null;
        const utmMedium =
          typeof body.utmMedium === 'string' && body.utmMedium.trim()
            ? body.utmMedium.trim().toLowerCase().slice(0, 60)
            : null;
        const isSuspect = !referrerHost && !utmSource && !country;
        await Promise.all([
          dbRecordPageView({
            path,
            referrerHost,
            sessionId,
            deviceType,
            utmSource,
            utmMedium,
            country,
            browserFamily,
            osFamily,
            isSuspect,
            isInternal,
          }),
          dbUpsertActiveSession({
            sessionId,
            path,
            deviceType,
            source: utmSource || referrerHost || 'Direct',
            country,
            city,
            browserFamily,
            osFamily,
            isSuspect,
            isInternal,
            incrementPage: true,
          }),
        ]);
        return NextResponse.json({ ok: true, persisted: true });
      }

      if (body.type === 'ping') {
        const deviceType = body.deviceType === 'mobile' ? 'mobile' : 'desktop';
        await dbUpsertActiveSession({
          sessionId,
          path,
          deviceType,
          country,
          city,
          browserFamily,
          osFamily,
          isSuspect: false,
          isInternal,
          incrementPage: false,
        });
        return NextResponse.json({ ok: true, persisted: true });
      }

      await Promise.all([
        dbRecordPageExit({
          path,
          sessionId,
          durationMs: Number(body.durationMs) || 0,
        }),
        dbMarkSessionOffline(sessionId),
      ]);
      return NextResponse.json({ ok: true, persisted: true });
    }

    return NextResponse.json({ ok: false, error: 'Unsupported event type' }, { status: 400 });
  } catch {
    // Analytics must never interrupt user browsing
    return NextResponse.json({ ok: true, persisted: false });
  }
}
