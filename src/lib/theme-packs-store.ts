import { cacheLife, cacheTag } from 'next/cache';
import {
  dbGetThemePackBySlug,
  dbListThemePacks,
  isDatabaseConfigured,
} from '@/lib/db';
import type { ThemePackRecord } from '@/types/theme-pack';

export async function fetchPublishedThemePacks(): Promise<ThemePackRecord[]> {
  'use cache';
  cacheTag('theme-packs');
  cacheLife('days');

  if (!isDatabaseConfigured()) return [];
  try {
    const rows = await dbListThemePacks({ publishedOnly: true });
    return rows.filter(
      (tp) => tp.status === 'published' && Boolean(tp.publishedAt)
    );
  } catch (err) {
    console.error('Neon fetchPublishedThemePacks failed:', err);
    return [];
  }
}

export async function fetchPublishedThemePackBySlug(
  slug: string
): Promise<ThemePackRecord | null> {
  'use cache';
  cacheTag('theme-packs', `theme-pack-${slug}`);
  cacheLife('days');

  if (!isDatabaseConfigured()) return null;
  try {
    const pack = await dbGetThemePackBySlug(slug);
    if (!pack || pack.status !== 'published' || !pack.publishedAt) {
      return null;
    }
    return pack;
  } catch (err) {
    console.error('Neon fetchPublishedThemePackBySlug failed:', err);
    return null;
  }
}
