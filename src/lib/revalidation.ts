import { revalidatePath, revalidateTag } from 'next/cache';

export function revalidateCatalog(
  slug?: string,
  extra?: { subject?: string; topics?: string[] }
): void {
  try {
    revalidateTag('worksheets', { expire: 0 });
    revalidatePath('/');
    revalidatePath('/worksheets');
    revalidatePath('/worksheets/[slug]', 'page');
    revalidatePath('/topics');
    revalidatePath('/topics/[topic]', 'page');
    revalidatePath('/preschool-themes');
    revalidatePath('/preschool-themes/[month]', 'page');
    revalidatePath('/ages/[age]', 'page');
    revalidatePath('/activities/[activity]', 'page');
    revalidatePath('/guides');
    revalidatePath('/guides/[slug]', 'page');
    revalidatePath('/sitemap.xml');
    revalidatePath('/rss.xml');
    revalidatePath('/llms.txt');
    if (slug) {
      revalidatePath(`/worksheets/${slug}`);
    }
    if (extra?.subject) {
      revalidatePath(`/worksheets/${extra.subject}`);
    }
    if (extra?.topics) {
      for (const topic of extra.topics) {
        if (topic) revalidatePath(`/topics/${topic}`);
      }
    }
  } catch (err) {
    console.warn('Revalidation skipped or partial:', err);
  }
}

export function revalidateSettings(): void {
  try {
    revalidateTag('site-settings', { expire: 0 });
    revalidatePath('/', 'layout');
    revalidatePath('/');
    revalidatePath('/ads.txt');
    revalidatePath('/contact');
    revalidatePath('/about');
    revalidatePath('/privacy-policy');
    revalidatePath('/worksheets/[slug]', 'page');
    revalidatePath('/guides/[slug]', 'page');
  } catch (err) {
    console.warn('Settings revalidation skipped or partial:', err);
  }
}

export function revalidateSongs(slug?: string): void {
  try {
    revalidateTag('songs', { expire: 0 });
    if (slug) {
      revalidateTag(`song-${slug}`, { expire: 0 });
      revalidatePath(`/songs/${slug}`);
    }
    revalidatePath('/songs');
    revalidatePath('/songs/[slug]', 'page');
    revalidatePath('/worksheets');
    revalidatePath('/sitemap.xml');
  } catch (err) {
    console.warn('Songs revalidation skipped or partial:', err);
  }
}

export function revalidateMiniBooks(slug?: string, relatedSongSlug?: string | null): void {
  try {
    revalidateTag('mini-books', { expire: 0 });
    if (slug) {
      revalidateTag(`mini-book-${slug}`, { expire: 0 });
      revalidatePath(`/mini-books/${slug}`);
    }
    if (relatedSongSlug) {
      revalidateTag(`song-${relatedSongSlug}`, { expire: 0 });
      revalidatePath(`/songs/${relatedSongSlug}`);
    }
    revalidatePath('/mini-books');
    revalidatePath('/mini-books/[slug]', 'page');
    revalidatePath('/sitemap.xml');
  } catch (err) {
    console.warn('MiniBooks revalidation skipped or partial:', err);
  }
}
