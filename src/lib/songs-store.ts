import { cacheLife, cacheTag } from 'next/cache';
import {
  dbGetSongBySlug,
  dbListSongs,
  isDatabaseConfigured,
} from '@/lib/db';
import type { SongRecord } from '@/types/song';

export async function fetchPublishedSongs(): Promise<SongRecord[]> {
  'use cache';
  cacheTag('songs');
  cacheLife('days');

  if (!isDatabaseConfigured()) return [];
  try {
    const rows = await dbListSongs({ publishedOnly: true });
    return rows.filter(
      (s) => s.status === 'published' && Boolean(s.publishedAt)
    );
  } catch (err) {
    console.error('Neon fetchPublishedSongs failed:', err);
    return [];
  }
}

export async function fetchPublishedSongBySlug(
  slug: string
): Promise<SongRecord | null> {
  'use cache';
  cacheTag('songs', `song-${slug}`);
  cacheLife('days');

  if (!isDatabaseConfigured()) return null;
  try {
    const song = await dbGetSongBySlug(slug);
    if (!song || song.status !== 'published' || !song.publishedAt) {
      return null;
    }
    return song;
  } catch (err) {
    console.error('Neon fetchPublishedSongBySlug failed:', err);
    return null;
  }
}
