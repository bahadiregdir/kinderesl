import type { Worksheet, WorksheetCatalogItem } from '@/types/worksheet';
import { smartSearch } from '@/lib/smart-search';

export interface WorksheetFilterParams {
  q?: string;
  subject?: string;
  activity?: string;
  age?: string;
}

export function filterWorksheets<T extends Worksheet | WorksheetCatalogItem>(
  worksheets: T[],
  filters: WorksheetFilterParams
): T[] {
  const q = (filters.q || '').trim();
  const subject = (filters.subject || '').trim().toLowerCase();
  const activity = (filters.activity || '').trim().toLowerCase();
  const age = (filters.age || '').trim().toLowerCase();

  let ordered = worksheets;

  if (q) {
    const searchRes = smartSearch(q, worksheets);
    const rankMap = new Map<string, number>();
    searchRes.worksheets.forEach((r, idx) => {
      rankMap.set(r.item.slug, idx);
    });
    ordered = worksheets
      .filter((w) => rankMap.has(w.slug))
      .sort((a, b) => (rankMap.get(a.slug) ?? 9999) - (rankMap.get(b.slug) ?? 9999));
  }

  return ordered.filter((w) => {
    if (subject && w.subject.toLowerCase() !== subject) {
      return false;
    }

    if (activity) {
      const hasActivity = w.activityTypes.some((a) => a.toLowerCase() === activity);
      if (!hasActivity) {
        if (activity === 'dot-to-dot') {
          const hay =
            'searchIndex' in w
              ? w.searchIndex
              : [w.slug, w.title, ...(w.keywords ?? [])].join(' ').toLowerCase();
          if (
            !hay.includes('dot-to-dot') &&
            !hay.includes('dot to dot') &&
            !hay.includes('connect-the-dots') &&
            !hay.includes('connect the dots')
          ) {
            return false;
          }
        } else {
          return false;
        }
      }
    }

    if (age && !w.ageBands.some((b) => b.toLowerCase() === age)) {
      return false;
    }

    return true;
  });
}
