import { NextResponse } from 'next/server';
import {
  dbIncrementDownload,
  dbIncrementToolDownload,
  dbMarkSessionOffline,
  dbRecordInteraction,
  dbRecordPageExit,
  dbRecordPageView,
  dbRecordSearch,
  dbUpsertActiveSession,
  isDatabaseConfigured,
} from '@/lib/db';

const BOT_UA_RE =
  /bot|crawl|spider|slurp|bingpreview|lighthouse|headless|puppeteer|playwright|selenium|phantomjs|python-requests|curl\/|wget\/|ahrefs|semrush|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|anthropic|facebookexternalhit|twitterbot|whatsapp|telegrambot|slackbot|discordbot|vercel-screenshot|pagespeed|gtmetrix|pingdom|uptimerobot|googlebot|adsbot-google|mediapartners-google|google-inspectiontool|googleother|google-read-aloud|apis-google|storebot-google|duplexweb-google|applebot|bingbot|yandex|duckduckbot|baiduspider|oai-searchbot|chatgpt-user|perplexitybot|amazonbot|meta-externalagent|pinterest/i;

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
      category?: string;
      action?: string;
      target?: string;
      meta?: Record<string, unknown> | null;
    };

    if (
      body.type === 'interaction' &&
      (body.category === 'listen' || body.category === 'game') &&
      typeof body.action === 'string' &&
      typeof body.target === 'string'
    ) {
      const ua = request.headers.get('user-agent') || '';
      if (BOT_UA_RE.test(ua)) {
        return NextResponse.json({ ok: true, persisted: false });
      }
      await dbRecordInteraction({
        category: body.category,
        action: body.action,
        target: body.target,
        meta: body.meta ?? null,
      });
      return NextResponse.json({ ok: true, persisted: true });
    }

    if (body.type === 'download' && typeof body.slug === 'string') {
      const cleanSlug = body.slug.trim().toLowerCase().slice(0, 120);
      if (/^[a-z0-9-]+$/.test(cleanSlug)) {
        await dbIncrementDownload(cleanSlug);
      }
      return NextResponse.json({ ok: true, persisted: true });
    }

    if (body.type === 'tool_download' && typeof body.slug === 'string') {
      const cleanSlug = body.slug.trim().toLowerCase().slice(0, 120);
      if (/^[a-z0-9-]+$/.test(cleanSlug)) {
        await dbIncrementToolDownload(cleanSlug);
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
      const ua = request.headers.get('user-agent') || '';
      if (BOT_UA_RE.test(ua)) {
        return NextResponse.json({ ok: true, persisted: false });
      }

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
        await Promise.all([
          dbRecordPageView({
            path,
            referrerHost,
            sessionId,
            deviceType,
            utmSource,
            utmMedium,
            country,
          }),
          dbUpsertActiveSession({
            sessionId,
            path,
            deviceType,
            source: utmSource || referrerHost || 'Direct',
            country,
            city,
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
