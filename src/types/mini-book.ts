export type MiniBookStatus = 'draft' | 'scheduled' | 'published';

export interface MiniBookRecord {
  id: string;
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  intro: string;
  howToUse: string;
  theme: string;
  ageRange: string;
  vocabulary: string[];
  pageTexts: string[];
  pdfUrl: string;
  pdfUrlA4: string | null;
  bigBookPdfUrl: string | null;
  colorPdfUrl: string | null;
  colorPdfUrlA4: string | null;
  colorBigBookPdfUrl: string | null;
  previewImage: string | null;
  coverImage: string | null;
  pinterestPin: string | null;
  relatedSongSlug: string | null;
  relatedWorksheetSlugs: string[];
  status: MiniBookStatus;
  publishAt: string | null;
  publishedAt: string | null;
  author: 'KinderESL Teaching Team';
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
}
