import { cacheLife, cacheTag } from 'next/cache';
import {
  dbGetSundayPackBySlug,
  dbListSundayPacks,
  isDatabaseConfigured,
  type SundayPackRecord,
} from '@/lib/db';

export async function fetchPublishedSundayPacks(): Promise<SundayPackRecord[]> {
  'use cache';
  cacheTag('sunday-packs');
  cacheLife('minutes');

  if (!isDatabaseConfigured()) return [];
  try {
    return await dbListSundayPacks({ publishedOnly: true });
  } catch {
    return [];
  }
}

export async function fetchAllSundayPacks(): Promise<SundayPackRecord[]> {
  'use cache';
  cacheTag('sunday-packs');
  cacheLife('minutes');

  if (!isDatabaseConfigured()) return [];
  try {
    return await dbListSundayPacks({ publishedOnly: false });
  } catch {
    return [];
  }
}

export async function fetchSundayPackBySlug(
  slug: string
): Promise<SundayPackRecord | null> {
  'use cache';
  cacheTag('sunday-packs', `sunday-pack-${slug}`);
  cacheLife('minutes');

  if (!isDatabaseConfigured()) return null;
  try {
    return await dbGetSundayPackBySlug(slug);
  } catch {
    return null;
  }
}
