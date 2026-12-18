import { siteConfig } from '@/config/site';
import { buildSeoDescription } from '@/lib/seo-meta';

/** Shared with the lesson-plan admin API so stored copy is not cut off on the page. */
export const LESSON_PLAN_SEO_TITLE_MAX = 70;
export const LESSON_PLAN_META_DESCRIPTION_MAX = 165;

const BRAND = siteConfig.name;
const TITLE_SUFFIX = ` | ${BRAND}`;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const BRAND_SUFFIX_RE = new RegExp(
  `\\s*(?:\\||[-–—])\\s*${escapeRegExp(BRAND)}\\s*$`,
  'i'
);

function clampTitle(value: string, max: number): string {
  if (value.length <= max) return value;
  const slice = value.slice(0, max);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace >= 24 ? slice.slice(0, lastSpace) : slice;
  return cut.replace(/[\s|:;,.–—-]+$/g, '').trim();
}

export interface LessonPlanDocumentTitle {
  /** Pass to Next metadata. A string receives the root ` | KinderESL` template once. */
  title: string | { absolute: string };
  /** Exact `<title>` / social title after suffix rules. */
  fullTitle: string;
}

/**
 * Lesson-plan titles are stored up to 70 characters.
 * The root layout appends ` | KinderESL`, which used to chop anything over 48
 * characters and doubled the suffix when the stored title already had it.
 */
export function resolveLessonPlanDocumentTitle(rawTitle: string): LessonPlanDocumentTitle {
  const clean = rawTitle.replace(/\s+/g, ' ').trim();
  if (!clean) {
    return {
      title: 'Lesson Plan',
      fullTitle: `Lesson Plan${TITLE_SUFFIX}`,
    };
  }

  if (BRAND_SUFFIX_RE.test(clean)) {
    const absolute = clampTitle(clean, LESSON_PLAN_SEO_TITLE_MAX);
    return { title: { absolute }, fullTitle: absolute };
  }

  const inner = clampTitle(clean, LESSON_PLAN_SEO_TITLE_MAX);
  return {
    title: inner,
    fullTitle: `${inner}${TITLE_SUFFIX}`,
  };
}

/**
 * Keep an admin-accepted description (up to 165 characters) intact.
 * Very short blurbs are still expanded into the usual SEO range.
 */
export function buildLessonPlanMetaDescription(rawDescription: string): string {
  const text = rawDescription.replace(/\s+/g, ' ').trim();
  if (!text) return '';
  if (text.length <= LESSON_PLAN_META_DESCRIPTION_MAX && text.length >= 70) {
    return text;
  }
  return buildSeoDescription(text, 70, LESSON_PLAN_META_DESCRIPTION_MAX);
}
