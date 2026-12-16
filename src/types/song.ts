export type SongStatus = 'draft' | 'scheduled' | 'published';

export interface SongAction {
  line: string;
  motion: string;
}

export interface SongRecord {
  id: string;
  slug: string;
  title: string;
  status: SongStatus;
  publishAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  youtubeId: string | null;
  durationSeconds: number | null;
  topic: string;
  ageRange: string;
  seoTitle: string;
  metaDescription: string;
  intro: string;
  lyrics: string;
  targetVocabulary: string[];
  languagePattern: string;
  actions: SongAction[];
  classroomTips: string;
  relatedWorksheetSlugs: string[];
  relatedListenSlugs: string[];
  coverImageUrl: string | null;
}

export interface SongUpsertInput {
  id?: string;
  slug: string;
  title: string;
  status?: SongStatus;
  publishAt?: string | null;
  youtubeId?: string | null;
  durationSeconds?: number | null;
  topic?: string;
  ageRange?: string;
  seoTitle?: string;
  metaDescription?: string;
  intro?: string;
  lyrics?: string;
  targetVocabulary?: string[];
  languagePattern?: string;
  actions?: SongAction[];
  classroomTips?: string;
  relatedWorksheetSlugs?: string[];
  relatedListenSlugs?: string[];
  coverImageUrl?: string | null;
}
