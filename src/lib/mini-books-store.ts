import { cacheLife, cacheTag } from 'next/cache';
import {
  dbGetMiniBookBySlug,
  dbListMiniBooks,
  dbListPublishedMiniBooksBySong,
  isDatabaseConfigured,
} from '@/lib/db';
import type { MiniBookRecord } from '@/types/mini-book';

export async function fetchPublishedMiniBooks(): Promise<MiniBookRecord[]> {
  'use cache';
  cacheTag('mini-books');
  cacheLife('days');

  if (!isDatabaseConfigured()) return [];
  try {
    const rows = await dbListMiniBooks({ publishedOnly: true });
    return rows.filter(
      (b) => b.status === 'published' && Boolean(b.publishedAt)
    );
  } catch (err) {
    console.error('Neon fetchPublishedMiniBooks failed:', err);
    return [];
  }
}

export async function fetchPublishedMiniBookBySlug(
  slug: string
): Promise<MiniBookRecord | null> {
  'use cache';
  cacheTag('mini-books', `mini-book-${slug}`);
  cacheLife('days');

  if (!isDatabaseConfigured()) return null;
  try {
    const book = await dbGetMiniBookBySlug(slug);
    if (!book || book.status !== 'published' || !book.publishedAt) {
      return null;
    }
    return book;
  } catch (err) {
    console.error('Neon fetchPublishedMiniBookBySlug failed:', err);
    return null;
  }
}

export async function fetchMiniBooksByRelatedSong(
  songSlug: string
): Promise<MiniBookRecord[]> {
  'use cache';
  cacheTag('mini-books');
  cacheLife('days');

  if (!isDatabaseConfigured() || !songSlug) return [];
  try {
    return await dbListPublishedMiniBooksBySong(songSlug);
  } catch (err) {
    console.error('Neon fetchMiniBooksByRelatedSong failed:', err);
    return [];
  }
}
