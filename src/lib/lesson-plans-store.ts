import { cacheLife, cacheTag } from 'next/cache';
import {
  dbGetLessonPlanBySlug,
  dbListLessonPlans,
  dbListPublishedLessonPlansByMiniBook,
  dbListPublishedLessonPlansBySong,
  isDatabaseConfigured,
} from '@/lib/db';
import type { LessonPlanRecord } from '@/types/lesson-plan';

export async function fetchPublishedLessonPlans(): Promise<LessonPlanRecord[]> {
  'use cache';
  cacheTag('lesson-plans');
  cacheLife('days');

  if (!isDatabaseConfigured()) return [];
  try {
    const rows = await dbListLessonPlans({ publishedOnly: true });
    return rows.filter(
      (lp) => lp.status === 'published' && Boolean(lp.publishedAt)
    );
  } catch (err) {
    console.error('Neon fetchPublishedLessonPlans failed:', err);
    return [];
  }
}

export async function fetchPublishedLessonPlanBySlug(
  slug: string
): Promise<LessonPlanRecord | null> {
  'use cache';
  cacheTag('lesson-plans', `lesson-plan-${slug}`);
  cacheLife('days');

  if (!isDatabaseConfigured()) return null;
  try {
    const plan = await dbGetLessonPlanBySlug(slug);
    if (!plan || plan.status !== 'published' || !plan.publishedAt) {
      return null;
    }
    return plan;
  } catch (err) {
    console.error('Neon fetchPublishedLessonPlanBySlug failed:', err);
    return null;
  }
}

export async function fetchLessonPlansByRelatedSong(
  songSlug: string
): Promise<LessonPlanRecord[]> {
  'use cache';
  cacheTag('lesson-plans');
  cacheLife('days');

  if (!isDatabaseConfigured() || !songSlug) return [];
  try {
    return await dbListPublishedLessonPlansBySong(songSlug);
  } catch (err) {
    console.error('Neon fetchLessonPlansByRelatedSong failed:', err);
    return [];
  }
}

export async function fetchLessonPlansByRelatedMiniBook(
  miniBookSlug: string
): Promise<LessonPlanRecord[]> {
  'use cache';
  cacheTag('lesson-plans');
  cacheLife('days');

  if (!isDatabaseConfigured() || !miniBookSlug) return [];
  try {
    return await dbListPublishedLessonPlansByMiniBook(miniBookSlug);
  } catch (err) {
    console.error('Neon fetchLessonPlansByRelatedMiniBook failed:', err);
    return [];
  }
}
