import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { PublishedDateBadge } from '@/components/PublishedDateBadge';
import { MiniBookDownloadBox } from '@/components/MiniBookDownloadBox';
import { MiniBookInteractivePreview } from '@/components/MiniBookInteractivePreview';
import { WorksheetCard } from '@/components/WorksheetCard';
import { AdUnit } from '@/components/AdUnit';
import { NewsletterBox } from '@/components/NewsletterBox';
import {
  fetchPublishedMiniBookBySlug,
  fetchPublishedMiniBooks,
} from '@/lib/mini-books-store';
import { fetchPublishedSongBySlug } from '@/lib/songs-store';
import { fetchLessonPlansByRelatedMiniBook } from '@/lib/lesson-plans-store';
import { fetchAllWorksheets } from '@/lib/worksheets-store';
import { getSiteUrl } from '@/config/site';
import { DEFAULT_OG_IMAGE, buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Music,
  Scissors,
  Sparkles,
} from 'lucide-react';

interface MiniBookDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const books = await fetchPublishedMiniBooks();
  if (books.length === 0) {
    return [{ slug: '__placeholder__' }];
  }
  return books.map((b) => ({ slug: b.slug }));
}

function renderSimpleMarkdown(text: string): React.ReactNode {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, idx) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const isList = lines.every((l) => /^([-*]|\d+\.)\s+/.test(l));
    if (isList) {
      return (
        <ul key={idx} className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-700">
          {lines.map((l, i) => (
            <li key={i}>{l.replace(/^([-*]|\d+\.)\s+/, '')}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={idx} className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
        {block}
      </p>
    );
  });
}

export async function generateMetadata({ params }: MiniBookDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const book = await fetchPublishedMiniBookBySlug(slug);
  if (!book) {
    return { title: 'Mini Book Not Found', robots: { index: false, follow: false } };
  }

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/mini-books/${book.slug}`;
  const seoTitle = buildSeoTitle(book.seoTitle || book.title);
  const seoDescription = buildSeoDescription(
    book.metaDescription || book.intro || `${book.title} free printable foldable mini book.`
  );
  const ogImg = book.pinterestPin || book.coverImage || book.previewImage || DEFAULT_OG_IMAGE.url;

  return {
    title: seoTitle,
    description: seoDescription,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url: pageUrl,
      type: 'article',
      images: [{ url: ogImg, alt: book.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: seoTitle,
      description: seoDescription,
      images: [ogImg],
    },
    robots: { index: true, follow: true },
  };
}

async function MiniBookDetailContent({ params }: MiniBookDetailProps) {
  const { slug } = await params;
  const book = await fetchPublishedMiniBookBySlug(slug);
  if (!book) notFound();

  const [allWorksheets, relatedSong, relatedLessonPlans] = await Promise.all([
    fetchAllWorksheets(),
    book.relatedSongSlug ? fetchPublishedSongBySlug(book.relatedSongSlug) : Promise.resolve(null),
    fetchLessonPlansByRelatedMiniBook(book.slug),
  ]);

  const wsMap = new Map(allWorksheets.map((w) => [w.slug, w]));
  const relatedWorksheets = book.relatedWorksheetSlugs
    .map((s) => wsMap.get(s))
    .filter((w): w is (typeof allWorksheets)[number] => Boolean(w));

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/mini-books/${book.slug}`;
  const displayImg = book.previewImage || book.coverImage;

  const learningResourceSchema = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: book.title,
    description: book.metaDescription || book.intro,
    educationalLevel: 'Preschool, Kindergarten',
    isAccessibleForFree: true,
    learningResourceType: 'Printable Foldable Mini Book',
    inLanguage: 'en-US',
    url: pageUrl,
    ...(displayImg ? { image: displayImg } : {}),
    author: {
      '@type': 'Organization',
      name: 'KinderESL Teaching Team',
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'KinderESL Teaching Team',
      url: siteUrl,
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(learningResourceSchema) }}
      />

      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Mini Books', href: '/mini-books' },
              { label: book.title },
            ]}
          />
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
            <header className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {book.theme && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
                    <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
                    <span className="capitalize">{book.theme.replace(/-/g, ' ')}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                  <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                  <span>Ages {book.ageRange || '3-6'}</span>
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading leading-tight">
                {book.title}
              </h1>

              <p className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
                <span>
                  Prepared by <span className="text-[#2E6B6B] font-bold">KinderESL Teaching Team</span> · 100% Free for Preschool &amp; Kindergarten Classrooms
                </span>
                <PublishedDateBadge
                  publishedAt={book.publishedAt}
                  updatedAt={book.updatedAt}
                  fallbackDate={book.createdAt}
                />
              </p>
            </header>

            {displayImg && (
              <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-[#FAF8F3] shadow-2xs">
                <img
                  src={displayImg}
                  alt={`${book.title} preview`}
                  className="w-full h-auto object-cover"
                />
              </figure>
            )}

            {book.intro && (
              <div className="border-l-4 border-[#2E6B6B] pl-4 py-2 bg-[#F0F7F7]/50 rounded-r-lg space-y-2">
                {renderSimpleMarkdown(book.intro)}
              </div>
            )}

            {/* Download Box */}
            <MiniBookDownloadBox
              slug={book.slug}
              title={book.title}
              pdfUrl={book.pdfUrl}
              pdfUrlA4={book.pdfUrlA4}
              bigBookPdfUrl={book.bigBookPdfUrl}
              colorPdfUrl={book.colorPdfUrl}
              colorPdfUrlA4={book.colorPdfUrlA4}
              colorBigBookPdfUrl={book.colorBigBookPdfUrl}
            />

            <MiniBookInteractivePreview
              title={book.title}
              previewImage={book.previewImage}
              coverImage={book.coverImage}
              pageTexts={book.pageTexts}
            />

            <AdUnit slotType="in-content" />

            {/* How to Fold */}
            {book.howToUse && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
                <h2 className="text-xl font-bold text-slate-900 font-heading flex items-center gap-2">
                  <Scissors className="w-5 h-5 text-[#2E6B6B]" />
                  <span>How to Fold &amp; Use in Class</span>
                </h2>
                <div className="space-y-2">{renderSimpleMarkdown(book.howToUse)}</div>
              </section>
            )}

            {/* Page Texts */}
            {book.pageTexts.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <h2 className="text-xl font-bold text-slate-900 font-heading">
                  Mini Book Page-by-Page Text
                </h2>
                <ol className="space-y-2.5">
                  {book.pageTexts.map((txt, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-sm text-slate-800"
                    >
                      <span className="px-2 py-0.5 rounded-md bg-[#2E6B6B] text-white text-xs font-bold shrink-0">
                        {idx === 0 ? 'Cover' : `P.${idx}`}
                      </span>
                      <span>{txt}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Vocabulary */}
            {book.vocabulary.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
                <h2 className="text-xl font-bold text-slate-900 font-heading">
                  Target Vocabulary
                </h2>
                <div className="flex flex-wrap gap-2">
                  {book.vocabulary.map((word) => (
                    <span
                      key={word}
                      className="px-3 py-1.5 rounded-full bg-[#F0F7F7] border border-[#d0e3e3] text-xs font-bold text-[#2E6B6B]"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Related Song */}
            {relatedSong && (
              <section className="rounded-2xl border border-rose-200 bg-rose-50/50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                    <Music className="w-3.5 h-3.5" />
                    <span>Companion Classroom Song</span>
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 font-heading">
                    {relatedSong.title}
                  </h2>
                  {relatedSong.metaDescription && (
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {relatedSong.metaDescription}
                    </p>
                  )}
                </div>
                <Link
                  href={`/songs/${relatedSong.slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0 transition-colors"
                >
                  <span>Sing &amp; View Lyrics</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </section>
            )}

            {/* Related Lesson Plan(s) */}
            {relatedLessonPlans.length > 0 && (
              <section className="space-y-3">
                {relatedLessonPlans.map((lp) => (
                  <div
                    key={lp.slug}
                    className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Free Lesson Plan</span>
                      </span>
                      <h2 className="text-lg font-bold text-slate-900 font-heading">{lp.title}</h2>
                      {(lp.summary || lp.metaDescription) && (
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {lp.summary || lp.metaDescription}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/lesson-plans/${lp.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0 transition-colors"
                    >
                      <span>View Free Lesson Plan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </section>
            )}

            {/* Related Worksheets */}
            {relatedWorksheets.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-xl font-bold text-slate-900 font-heading">
                  Related Printable Worksheets
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {relatedWorksheets.map((ws) => (
                    <WorksheetCard key={ws.slug} worksheet={ws} />
                  ))}
                </div>
              </section>
            )}

            <NewsletterBox source={`mini-book-${book.slug}`} />

            <div className="pt-4 border-t border-slate-200">
              <Link
                href="/mini-books"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2E6B6B] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to all mini books</span>
              </Link>
            </div>
          </article>
    </div>
  );
}

export default function MiniBookDetailPage(props: MiniBookDetailProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Loading mini book...
        </div>
      }
    >
      <MiniBookDetailContent {...props} />
    </Suspense>
  );
}
