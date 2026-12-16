import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import {
  fetchAllWorksheets,
  fetchWorksheetsBySubject,
  fetchWorksheetsByTopic,
  fetchWorksheetsByMonth,
  fetchWorksheetsByAgeBand,
  fetchWorksheetsByActivityType,
} from '@/lib/worksheets-store';
import { fetchPublishedSundayPacks } from '@/lib/sunday-packs-store';
import { fetchPublishedSongs } from '@/lib/songs-store';
import { fetchPublishedMiniBooks } from '@/lib/mini-books-store';
import { subjects } from '@/data/subjects';
import { topics } from '@/data/topics';
import { months } from '@/data/months';
import { ageBandsData } from '@/data/ages';
import { activitiesData } from '@/data/activities';
import { guides } from '@/data/guides';
import { TOOL_REGISTRY } from '@/data/tools';
import {
  LETTER_PAGES,
  NUMBER_PAGES,
  SOUND_BOX_PACK_PAGES,
  hasEnoughLetterContent,
  hasEnoughNumberContent,
  hasEnoughSoundBoxContent,
} from '@/data/programmatic-tools';
import { LISTEN_THEME_PACKS, getListenPackBySlug } from '@/lib/audio';
import { isListenThemeIndexable } from '@/data/listen-enrichment';
import { isIndexableCollection, type Worksheet } from '@/types/worksheet';
import { getSiteUrl, toAbsoluteAssetUrl } from '@/config/site';

function clampPastDate(date: Date, now: Date): Date {
  return date.getTime() > now.getTime() ? now : date;
}

function toLastModDate(ws: Worksheet, fallback = new Date()): Date {
  const raw = ws.updatedAt || ws.dateModified;
  if (!raw) return fallback;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return clampPastDate(parsed, fallback);
}

function getLatestDate(list: Worksheet[], fallback: Date): Date {
  if (list.length === 0) return fallback;
  let maxMs = 0;
  for (const ws of list) {
    const ms = toLastModDate(ws, fallback).getTime();
    if (ms > maxMs) maxMs = ms;
  }
  return maxMs > 0 ? new Date(maxMs) : fallback;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const baseUrl = getSiteUrl();
  const allWorksheets = await fetchAllWorksheets();
  const nowFallback = new Date();
  const latestModDate = getLatestDate(allWorksheets, nowFallback);

  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: latestModDate,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/worksheets`,
      lastModified: latestModDate,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/topics`,
      lastModified: latestModDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/preschool-themes`,
      lastModified: latestModDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides`,
      lastModified: latestModDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools`,
      lastModified: latestModDate,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    ...Object.values(TOOL_REGISTRY).map((tool) => ({
      url: `${baseUrl}${tool.path}`,
      lastModified: latestModDate,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    ...LETTER_PAGES.filter(hasEnoughLetterContent).map((item) => ({
      url: `${baseUrl}/tools/letter-tracing/${item.slug}`,
      lastModified: latestModDate,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...NUMBER_PAGES.filter(hasEnoughNumberContent).map((item) => ({
      url: `${baseUrl}/tools/number-tracing/${item.slug}`,
      lastModified: latestModDate,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...SOUND_BOX_PACK_PAGES.filter(hasEnoughSoundBoxContent).map((item) => ({
      url: `${baseUrl}/tools/sound-boxes-maker/${item.slug}`,
      lastModified: latestModDate,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/listen`,
      lastModified: latestModDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/games`,
      lastModified: latestModDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...[
      'split-screen-race',
      'mystery-grid',
      'magic-spotlight',
      'circle-time-wheel',
      'odd-one-out',
      'cvc-sound-boxes',
      'memory-match',
      'i-spy-hunt',
      'bingo-caller',
    ].map((gameSlug) => ({
      url: `${baseUrl}/games/${gameSlug}`,
      lastModified: latestModDate,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...LISTEN_THEME_PACKS.filter((pack) => {
      const full = getListenPackBySlug(pack.slug);
      return isListenThemeIndexable(pack.slug, full?.items.length ?? 0);
    }).map((pack) => ({
      url: `${baseUrl}/listen/${pack.slug}`,
      lastModified: latestModDate,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/about`,
      lastModified: latestModDate,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: latestModDate,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: latestModDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/cookie-policy`,
      lastModified: latestModDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: latestModDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  // Subjects (enter sitemap when count >= 1)
  for (const s of subjects) {
    const items = await fetchWorksheetsBySubject(s.slug);
    if (isIndexableCollection(items.length)) {
      routes.push({
        url: `${baseUrl}/worksheets/${s.slug}`,
        lastModified: getLatestDate(items, latestModDate),
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  }

  // Topics (enter sitemap when count >= 1)
  for (const t of topics) {
    const items = await fetchWorksheetsByTopic(t.slug);
    if (isIndexableCollection(items.length)) {
      routes.push({
        url: `${baseUrl}/topics/${t.slug}`,
        lastModified: getLatestDate(items, latestModDate),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  }

  // Months (enter sitemap when count >= 1; empty months like june/july stay excluded)
  for (const m of months) {
    const items = await fetchWorksheetsByMonth(m.monthNumber);
    if (isIndexableCollection(items.length)) {
      routes.push({
        url: `${baseUrl}/preschool-themes/${m.slug}`,
        lastModified: getLatestDate(items, latestModDate),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  }

  // Age groups (enter sitemap when count >= 1)
  for (const a of ageBandsData) {
    const items = await fetchWorksheetsByAgeBand(a.slug);
    if (isIndexableCollection(items.length)) {
      routes.push({
        url: `${baseUrl}/ages/${a.slug}`,
        lastModified: getLatestDate(items, latestModDate),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  }

  // Activity types (enter sitemap when count >= 1)
  for (const act of activitiesData) {
    const items = await fetchWorksheetsByActivityType(act.slug);
    if (isIndexableCollection(items.length)) {
      routes.push({
        url: `${baseUrl}/activities/${act.slug}`,
        lastModified: getLatestDate(items, latestModDate),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  }

  // Educator teaching guides
  for (const g of guides) {
    const mod = new Date(g.dateModified || latestModDate);
    const safeMod = Number.isNaN(mod.getTime())
      ? latestModDate
      : clampPastDate(mod, nowFallback);
    routes.push({
      url: `${baseUrl}/guides/${g.slug}`,
      lastModified: safeMod,
      changeFrequency: 'monthly',
      priority: 0.8,
      images: [toAbsoluteAssetUrl(`/images/guides/${g.slug}.png`, baseUrl)],
    });
  }

  // Individual published worksheet pages with real updatedAt lastmod + preview images for Google Images
  for (const ws of allWorksheets) {
    const rawImages = [
      ...(ws.previewImages || []),
      ...(ws.pinterestPinImage ? [ws.pinterestPinImage] : []),
    ].filter(Boolean);
    const uniqueImages = Array.from(
      new Set(rawImages.map((img) => toAbsoluteAssetUrl(img, baseUrl)))
    );
    routes.push({
      url: `${baseUrl}/worksheets/${ws.slug}`,
      lastModified: toLastModDate(ws, latestModDate),
      changeFrequency: 'weekly',
      priority: 0.9,
      ...(uniqueImages.length > 0 ? { images: uniqueImages } : {}),
    });
  }

  // Sunday Packs (hub + published packs only)
  const publishedPacks = await fetchPublishedSundayPacks();
  routes.push({
    url: `${baseUrl}/sunday-packs`,
    lastModified: latestModDate,
    changeFrequency: 'weekly',
    priority: 0.7,
  });
  for (const pack of publishedPacks) {
    routes.push({
      url: `${baseUrl}/sunday-packs/${pack.slug}`,
      lastModified: new Date(pack.updatedAt || pack.publishAt),
      changeFrequency: 'weekly',
      priority: 0.8,
      ...(pack.coverImageUrl ? { images: [toAbsoluteAssetUrl(pack.coverImageUrl, baseUrl)] } : {}),
    });
  }

  // Songs (hub + published songs only; draft/scheduled excluded)
  const publishedSongs = await fetchPublishedSongs();
  routes.push({
    url: `${baseUrl}/songs`,
    lastModified: latestModDate,
    changeFrequency: 'weekly',
    priority: 0.8,
  });
  for (const song of publishedSongs) {
    routes.push({
      url: `${baseUrl}/songs/${song.slug}`,
      lastModified: new Date(song.updatedAt || song.publishedAt || song.createdAt),
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  // Mini Books (hub + published mini books only)
  const publishedMiniBooks = await fetchPublishedMiniBooks();
  routes.push({
    url: `${baseUrl}/mini-books`,
    lastModified: latestModDate,
    changeFrequency: 'weekly',
    priority: 0.8,
  });
  for (const book of publishedMiniBooks) {
    routes.push({
      url: `${baseUrl}/mini-books/${book.slug}`,
      lastModified: new Date(book.updatedAt || book.publishedAt || book.createdAt),
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  return routes;
}
