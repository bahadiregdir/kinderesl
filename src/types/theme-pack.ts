import type { LessonPlanFaq, LessonPlanVocabularyItem } from '@/types/lesson-plan';

export type ThemePackStatus = 'draft' | 'scheduled' | 'published';

export interface ThemePackRecord {
  id: string;
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  summary: string;
  theme: string;
  ageRange: string;
  level: string;
  durationLabel: string;
  prepTime: string;
  whatIsInside: string[];
  howToUse: string;
  vocabulary: LessonPlanVocabularyItem[];
  teacherTips: string;
  faqs: LessonPlanFaq[];
  relatedLessonPlanSlugs: string[];
  relatedWorksheetSlugs: string[];
  relatedMiniBookSlugs: string[];
  relatedSongSlugs: string[];
  relatedToolSlugs: string[];
  relatedGameSlugs: string[];
  relatedListenSlugs: string[];
  packPdfUrl: string | null;
  packPdfA4Url: string | null;
  pdfPageCount: number | null;
  bundledWorksheetCount: number | null;
  bundledWorksheetSlugs: string[];
  coverImageUrl: string | null;
  previewImageUrl: string | null;
  pinterestPinUrl: string | null;
  isAllFree: boolean;
  status: ThemePackStatus;
  publishAt: string | null;
  publishedAt: string | null;
  author: 'KinderESL Teaching Team';
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
}
