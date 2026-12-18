import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { PublishedDateBadge } from '@/components/PublishedDateBadge';
import { LiteYouTubeEmbed } from '@/components/LiteYouTubeEmbed';
import { PrintSongButton } from '@/components/PrintSongButton';
import { WorksheetCard } from '@/components/WorksheetCard';
import { AdUnit } from '@/components/AdUnit';
import { NewsletterBox } from '@/components/NewsletterBox';
import { fetchPublishedSongBySlug, fetchPublishedSongs } from '@/lib/songs-store';
import { fetchMiniBooksByRelatedSong } from '@/lib/mini-books-store';
import { fetchLessonPlansByRelatedSong } from '@/lib/lesson-plans-store';
import { fetchAllWorksheets } from '@/lib/worksheets-store';
import { getListenPackBySlug } from '@/lib/audio';
import { getSiteUrl } from '@/config/site';
import { DEFAULT_OG_IMAGE, buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Hand,
  Lightbulb,
  Music,
  Sparkles,
  Volume2,
} from 'lucide-react';

interface SongDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const songs = await fetchPublishedSongs();
  if (songs.length === 0) {
    return [{ slug: '__placeholder__' }];
  }
  return songs.map((s) => ({ slug: s.slug }));
}

function getYouTubeThumb(youtubeId: string | null, coverImageUrl: string | null): string {
  if (coverImageUrl?.trim()) return coverImageUrl.trim();
  if (youtubeId?.trim()) {
    return `https://i.ytimg.com/vi/${encodeURIComponent(youtubeId.trim())}/hqdefault.jpg`;
  }
  return DEFAULT_OG_IMAGE.url;
}

function toIsoDuration(seconds: number | null): string | undefined {
  if (!seconds || seconds <= 0) return undefined;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins > 0 ? `PT${mins}M${secs}S` : `PT${secs}S`;
}

function renderSimpleMarkdownParagraphs(text: string): React.ReactNode {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, idx) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const isBulletList = lines.every((l) => /^[-*]\s+/.test(l));
    if (isBulletList) {
      return (
        <ul key={idx} className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-slate-700">
          {lines.map((l, i) => (
            <li key={i}>{l.replace(/^[-*]\s+/, '')}</li>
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

export async function generateMetadata({ params }: SongDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const song = await fetchPublishedSongBySlug(slug);
  if (!song) {
    return { title: 'Song Not Found', robots: { index: false, follow: false } };
  }

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/songs/${song.slug}`;
  const seoTitle = buildSeoTitle(song.seoTitle || song.title);
  const seoDescription = buildSeoDescription(
    song.metaDescription || song.intro || `${song.title} preschool ESL song with lyrics and TPR motions.`
  );
  const thumb = getYouTubeThumb(song.youtubeId, song.coverImageUrl);

  return {
    title: seoTitle,
    description: seoDescription,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url: pageUrl,
      type: 'video.other',
      images: [{ url: thumb, width: 1280, height: 720, alt: song.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: seoTitle,
      description: seoDescription,
      images: [thumb],
    },
    robots: { index: true, follow: true },
  };
}

async function SongDetailContent({ params }: SongDetailProps) {
  const { slug } = await params;
  const song = await fetchPublishedSongBySlug(slug);
  if (!song) notFound();

  const [allWorksheets, relatedMiniBooks, relatedLessonPlans] = await Promise.all([
    fetchAllWorksheets(),
    fetchMiniBooksByRelatedSong(song.slug),
    fetchLessonPlansByRelatedSong(song.slug),
  ]);
  const wsMap = new Map(allWorksheets.map((w) => [w.slug, w]));
  const relatedWorksheets = song.relatedWorksheetSlugs
    .map((s) => wsMap.get(s))
    .filter((w): w is (typeof allWorksheets)[number] => Boolean(w));

  const relatedListenPacks = song.relatedListenSlugs
    .map((s) => ({ slug: s, pack: getListenPackBySlug(s) }))
    .filter((x) => Boolean(x.pack));

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/songs/${song.slug}`;
  const ytThumb = song.youtubeId
    ? `https://i.ytimg.com/vi/${encodeURIComponent(song.youtubeId)}/hqdefault.jpg`
    : getYouTubeThumb(song.youtubeId, song.coverImageUrl);

  const videoSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: song.title,
    description: song.metaDescription || song.intro,
    thumbnailUrl: [ytThumb],
    uploadDate: song.publishedAt || song.createdAt,
    ...(song.youtubeId
      ? { embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(song.youtubeId)}` }
      : {}),
    ...(toIsoDuration(song.durationSeconds)
      ? { duration: toIsoDuration(song.durationSeconds) }
      : {}),
    publisher: {
      '@type': 'Organization',
      name: 'KinderESL Teaching Team',
      url: siteUrl,
    },
    mainEntityOfPage: pageUrl,
  };

  const formattedLyricsLines = song.lyrics.split('\n');

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
      />

      <div className="no-print bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Songs', href: '/songs' },
              { label: song.title },
            ]}
          />
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
        {/* Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {song.topic && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
                  <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
                  <span className="capitalize">{song.topic.replace(/-/g, ' ')}</span>
                </span>
              )}
              {song.ageRange && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                  <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                  <span>Ages {song.ageRange}</span>
                </span>
              )}
              {song.durationSeconds && song.durationSeconds > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {Math.floor(song.durationSeconds / 60)}:
                    {String(song.durationSeconds % 60).padStart(2, '0')}
                  </span>
                </span>
              )}
            </div>

            <PrintSongButton slug={song.slug} />
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading leading-tight">
            {song.title}
          </h1>

          <p className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
            <span>
              Prepared by <span className="text-[#2E6B6B] font-bold">KinderESL Teaching Team</span> for preschool, kindergarten &amp; ESL educators
            </span>
            <PublishedDateBadge
              publishedAt={song.publishedAt}
              updatedAt={song.updatedAt}
              fallbackDate={song.createdAt}
            />
          </p>

          {song.intro && (
            <div className="border-l-4 border-[#2E6B6B] pl-4 py-2 bg-[#F0F7F7]/50 rounded-r-lg space-y-2">
              {renderSimpleMarkdownParagraphs(song.intro)}
            </div>
          )}
        </header>

        {/* Lite YouTube Video Facade (hidden on print) */}
        {song.youtubeId && (
          <div className="no-print">
            <LiteYouTubeEmbed
              slug={song.slug}
              youtubeId={song.youtubeId}
              title={song.title}
              thumbnailUrl={song.coverImageUrl}
            />
          </div>
        )}

        {/* Printable Lyrics & Hand Motions Card */}
        <section className="song-print-card space-y-8">
          {/* Lyrics */}
          {song.lyrics && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Music className="w-5 h-5 text-[#2E6B6B]" />
                <h2 className="text-xl font-bold text-slate-900 font-heading">Lyrics</h2>
              </div>
              <div className="space-y-1.5 text-sm sm:text-base text-slate-800 leading-relaxed">
                {formattedLyricsLines.map((line, idx) => {
                  const trimmed = line.trim();
                  if (!trimmed) return <div key={idx} className="h-3" />;
                  const isSectionLabel = /^\[.+\]$/.test(trimmed);
                  if (isSectionLabel) {
                    return (
                      <div
                        key={idx}
                        className="pt-2 text-xs font-extrabold uppercase tracking-wider text-[#2E6B6B]"
                      >
                        {trimmed.replace(/^\[|\]$/g, '')}
                      </div>
                    );
                  }
                  return <p key={idx}>{trimmed}</p>;
                })}
              </div>
            </div>
          )}

          {/* Hand Motions Table */}
          {song.actions.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-6 py-4 bg-[#F0F7F7] border-b border-[#d0e3e3] flex items-center gap-2">
                <Hand className="w-5 h-5 text-[#2E6B6B]" />
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
                  Hand Motions &amp; TPR Actions
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-5 py-3 font-bold text-slate-800 w-1/2">Lyric Line</th>
                      <th className="px-5 py-3 font-bold text-slate-800 w-1/2">Classroom Motion</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {song.actions.map((act, idx) => (
                      <tr key={idx}>
                        <td className="px-5 py-3 font-semibold text-slate-900 align-top">
                          {act.line}
                        </td>
                        <td className="px-5 py-3 text-slate-700 align-top">{act.motion}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* AdUnit between sections (hidden on print) */}
        <div className="no-print">
          <AdUnit slotType="in-content" />
        </div>

        {/* Target Vocabulary + Language Pattern */}
        {(song.targetVocabulary.length > 0 || song.languagePattern) && (
          <section className="no-print rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900 font-heading">
              Target Vocabulary &amp; Language Pattern
            </h2>
            {song.languagePattern && (
              <div className="rounded-xl bg-[#F0F7F7] border border-[#d0e3e3] p-4 text-sm text-slate-800">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#2E6B6B] block mb-1">
                  Key Sentence Frame
                </span>
                <p className="font-bold text-base text-slate-900">{song.languagePattern}</p>
              </div>
            )}
            {song.targetVocabulary.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {song.targetVocabulary.map((word) => (
                  <span
                    key={word}
                    className="px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800"
                  >
                    {word}
                  </span>
                ))}
              </div>
            )}
          </section>
        )}

        {/* How to Use It in Class */}
        {song.classroomTips && (
          <section className="no-print rounded-2xl border border-slate-200 bg-amber-50/40 p-6 space-y-3">
            <h2 className="text-xl font-bold text-slate-900 font-heading flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <span>How to Use It in Class</span>
            </h2>
            <div className="space-y-3">{renderSimpleMarkdownParagraphs(song.classroomTips)}</div>
          </section>
        )}

        {/* Related Free Mini Book(s) */}
        {relatedMiniBooks.length > 0 && (
          <section className="no-print space-y-3">
            {relatedMiniBooks.map((mb) => (
              <div
                key={mb.slug}
                className="rounded-2xl border border-[#cde0e0] bg-[#F0F7F7]/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2E6B6B]">
                    <BookOpen className="w-3.5 h-3.5 text-[#F2B544]" />
                    <span>Free Mini Book</span>
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 font-heading">{mb.title}</h2>
                  {mb.metaDescription && (
                    <p className="text-xs text-slate-600 line-clamp-2">{mb.metaDescription}</p>
                  )}
                </div>
                <Link
                  href={`/mini-books/${mb.slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#245656] text-white text-xs font-bold shrink-0 transition-colors"
                >
                  <span>Download Free Mini Book</span>
                  <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                </Link>
              </div>
            ))}
          </section>
        )}

        {/* Related Free Lesson Plan(s) */}
        {relatedLessonPlans.length > 0 && (
          <section className="no-print space-y-3">
            {relatedLessonPlans.map((lp) => (
              <div
                key={lp.slug}
                className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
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
                  <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                </Link>
              </div>
            ))}
          </section>
        )}

        {/* Related Sound Library Packs */}
        {relatedListenPacks.length > 0 && (
          <section className="no-print space-y-3">
            <h2 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-[#2E6B6B]" />
              <span>Related Picture Sound Library Audio</span>
            </h2>
            <div className="flex flex-wrap gap-3">
              {relatedListenPacks.map(({ slug: listenSlug, pack }) => (
                <Link
                  key={listenSlug}
                  href={`/listen/${listenSlug}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#2E6B6B] text-sm font-bold text-[#2E6B6B] transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{pack?.title || listenSlug}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Related Worksheets */}
        {relatedWorksheets.length > 0 && (
          <section className="no-print space-y-4">
            <h2 className="text-xl font-bold text-slate-900 font-heading">
              Related Printable Worksheets
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedWorksheets.map((ws) => (
                <WorksheetCard key={ws.slug} worksheet={ws} />
              ))}
            </div>
          </section>
        )}

        <div className="no-print">
          <NewsletterBox source={`song-${song.slug}`} />
        </div>

        <div className="no-print pt-4 border-t border-slate-200">
          <Link
            href="/songs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2E6B6B] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all classroom songs</span>
          </Link>
        </div>
      </article>
    </div>
  );
}

export default function SongDetailPage(props: SongDetailProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Loading song...
        </div>
      }
    >
      <SongDetailContent {...props} />
    </Suspense>
  );
}
