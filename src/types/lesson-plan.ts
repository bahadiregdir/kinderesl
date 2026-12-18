export type LessonPlanStatus = 'draft' | 'scheduled' | 'published';

export interface LessonPlanStep {
  stage: string;
  duration: string;
  title: string;
  instructions: string;
  teacherTip?: string;
}

export interface LessonPlanFaq {
  question: string;
  answer: string;
}

export interface LessonPlanRecord {
  id: string;
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  summary: string;
  theme: string;
  ageRange: string;
  durationMinutes: number;
  level: string;
  prepTime: string;
  objectives: string[];
  vocabulary: string[];
  sentenceFrames: string[];
  materials: string[];
  steps: LessonPlanStep[];
  teacherTips: string;
  differentiation: string | null;
  faqs: LessonPlanFaq[];
  pdfUrl: string | null;
  pdfUrlA4: string | null;
  coverImage: string | null;
  previewImage: string | null;
  pinterestPin: string | null;
  relatedSongSlug: string | null;
  relatedMiniBookSlug: string | null;
  relatedWorksheetSlugs: string[];
  relatedToolSlugs: string[];
  status: LessonPlanStatus;
  publishAt: string | null;
  publishedAt: string | null;
  author: 'KinderESL Teaching Team';
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
}
