import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { PublishedDateBadge } from '@/components/PublishedDateBadge';
import { ThemePackDownloadBox } from '@/components/ThemePackDownloadBox';
import { LessonPlanVocabularySection } from '@/components/LessonPlanVocabularySection';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { AdUnit } from '@/components/AdUnit';
import { NewsletterBox } from '@/components/NewsletterBox';
import {
  fetchPublishedThemePackBySlug,
  fetchPublishedThemePacks,
} from '@/lib/theme-packs-store';
import { fetchPublishedLessonPlans } from '@/lib/lesson-plans-store';
import { fetchPublishedMiniBooks } from '@/lib/mini-books-store';
import { fetchPublishedSongs } from '@/lib/songs-store';
import { fetchAllWorksheets } from '@/lib/worksheets-store';
import { toWorksheetCardItem } from '@/lib/worksheet-slim';
import { groupLessonVocabulary } from '@/lib/lesson-plan-vocabulary-media';
import { TOOL_REGISTRY } from '@/data/tools';
import { PORTAL_GAMES } from '@/data/games';
import { getListenPackBySlug } from '@/lib/audio';
import { getSiteUrl } from '@/config/site';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-meta';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Gamepad2,
  Layers,
  Lightbulb,
  Music,
  Sparkles,
  Volume2,
  Wrench,
} from 'lucide-react';

interface ThemePackDetailProps {
  params: Promise<{ slug: string }>;
}

function renderSimpleMarkdown(md: string): React.ReactNode {
  const lines = md.split('\n');
  return lines.map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2" />;
    if (trimmed.startsWith('### ')) {
      return (
        <h3 key={i} className="text-base font-bold text-slate-900 mt-3 mb-1 font-heading">
          {trimmed.slice(4)}
        </h3>
      );
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h2 key={i} className="text-lg font-bold text-slate-900 mt-4 mb-1.5 font-heading">
          {trimmed.slice(3)}
        </h2>
      );
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return (
        <li key={i} className="ml-5 list-disc text-slate-700 text-sm leading-relaxed">
          {trimmed.slice(2)}
        </li>
      );
    }
    if (/^\d+\.\s/.test(trimmed)) {
      return (
        <li key={i} className="ml-5 list-decimal text-slate-700 text-sm leading-relaxed">
          {trimmed.replace(/^\d+\.\s/, '')}
        </li>
      );
    }
    return (
      <p key={i} className="text-sm text-slate-700 leading-relaxed">
        {trimmed}
      </p>
    );
  });
}

export async function generateStaticParams() {
  const packs = await fetchPublishedThemePacks();
  if (packs.length === 0) {
    return [{ slug: '__placeholder__' }];
  }
  return packs.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: ThemePackDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const pack = await fetchPublishedThemePackBySlug(slug);
  if (!pack) return {};

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/theme-packs/${pack.slug}`;
  const rawTitle = (pack.seoTitle || pack.title).replace(/\s+/g, ' ').trim();
  const title: Metadata['title'] = /\|\s*KinderESL$/i.test(rawTitle)
    ? { absolute: rawTitle }
    : { absolute: `${rawTitle} | KinderESL` };
  const description = (
    pack.metaDescription ||
    pack.summary ||
    `${pack.title} — free preschool ESL theme pack.`
  )
    .replace(/\s+/g, ' ')
    .trim();
  const ogImg =
    pack.pinterestPinUrl ||
    pack.coverImageUrl ||
    pack.previewImageUrl ||
    DEFAULT_OG_IMAGE.url;

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: rawTitle,
      description,
      url: pageUrl,
      type: 'article',
      images: [{ url: ogImg, alt: pack.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: rawTitle,
      description,
      images: [ogImg],
    },
  };
}

async function ThemePackDetailContent({ params }: ThemePackDetailProps) {
  const { slug } = await params;
  const pack = await fetchPublishedThemePackBySlug(slug);
  if (!pack) notFound();

  const [allWorksheets, allLessonPlans, allMiniBooks, allSongs] = await Promise.all([
    fetchAllWorksheets(),
    fetchPublishedLessonPlans(),
    fetchPublishedMiniBooks(),
    fetchPublishedSongs(),
  ]);

  const wsMap = new Map(allWorksheets.map((w) => [w.slug, w]));
  const lpMap = new Map(allLessonPlans.map((lp) => [lp.slug, lp]));
  const mbMap = new Map(allMiniBooks.map((mb) => [mb.slug, mb]));
  const songMap = new Map(allSongs.map((s) => [s.slug, s]));
  const toolList = Object.values(TOOL_REGISTRY);

  const relatedLessonPlans = pack.relatedLessonPlanSlugs
    .map((s) => lpMap.get(s))
    .filter((x): x is (typeof allLessonPlans)[number] => Boolean(x));
  const relatedWorksheets = pack.relatedWorksheetSlugs
    .map((s) => wsMap.get(s))
    .filter((x): x is (typeof allWorksheets)[number] => Boolean(x));
  const relatedMiniBooks = pack.relatedMiniBookSlugs
    .map((s) => mbMap.get(s))
    .filter((x): x is (typeof allMiniBooks)[number] => Boolean(x));
  const relatedSongs = pack.relatedSongSlugs
    .map((s) => songMap.get(s))
    .filter((x): x is (typeof allSongs)[number] => Boolean(x));
  const relatedTools = pack.relatedToolSlugs
    .map((s) => toolList.find((t) => t.slug === s || t.path === `/tools/${s}`))
    .filter((x): x is (typeof toolList)[number] => Boolean(x));
  const relatedGames = pack.relatedGameSlugs
    .map((s) => PORTAL_GAMES.find((g) => g.slug === s))
    .filter((x): x is (typeof PORTAL_GAMES)[number] => Boolean(x));
  const relatedListenPacks = pack.relatedListenSlugs
    .map((s) => {
      const lp = getListenPackBySlug(s);
      return lp ? { slug: s, title: lp.title } : null;
    })
    .filter((x): x is { slug: string; title: string } => Boolean(x));

  const vocabularyGroups = groupLessonVocabulary(pack.vocabulary);
  const totalResourcesCount =
    pack.relatedLessonPlanSlugs.length +
    pack.relatedWorksheetSlugs.length +
    pack.relatedMiniBookSlugs.length +
    pack.relatedSongSlugs.length +
    pack.relatedToolSlugs.length +
    pack.relatedGameSlugs.length +
    pack.relatedListenSlugs.length;

  const bundledSet = new Set(pack.bundledWorksheetSlugs);
  const hasBundledInfo =
    bundledSet.size > 0 ||
    (pack.bundledWorksheetCount !== null && pack.bundledWorksheetCount > 0);
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/theme-packs/${pack.slug}`;
  const heroImg = pack.coverImageUrl || pack.previewImageUrl;

  const jsonLd: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: pack.title,
      description: pack.metaDescription || pack.summary,
      learningResourceType: 'Complete Theme Pack',
      educationalLevel: ['Preschool', 'Kindergarten'],
      isAccessibleForFree: true,
      inLanguage: 'en',
      url: pageUrl,
      ...(heroImg ? { image: heroImg } : {}),
      ...(pack.publishedAt ? { datePublished: pack.publishedAt } : {}),
      dateModified: pack.updatedAt || pack.publishedAt || pack.createdAt,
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
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Theme Packs', item: `${siteUrl}/theme-packs` },
        { '@type': 'ListItem', position: 3, name: pack.title, item: pageUrl },
      ],
    },
  ];

  if (pack.faqs.length > 0) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: pack.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Theme Packs', href: '/theme-packs' },
              { label: pack.title },
            ]}
          />
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
        {/* Hero */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {pack.theme && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
                <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
                <span className="capitalize">{pack.theme.replace(/-/g, ' ')}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
              <Layers className="w-3.5 h-3.5 text-slate-500" />
              <span>Complete Theme Pack</span>
            </span>
            {pack.isAllFree && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>100% Free</span>
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading leading-tight">
            {pack.title}
          </h1>

          <p className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
            <span>
              Prepared by <span className="text-[#2E6B6B] font-bold">KinderESL Teaching Team</span> · Instant Free Downloads for Preschool &amp; Kindergarten Classrooms
            </span>
            <PublishedDateBadge
              publishedAt={pack.publishedAt}
              updatedAt={pack.updatedAt}
              fallbackDate={pack.createdAt}
            />
          </p>

          {pack.summary && (
            <div className="border-l-4 border-[#2E6B6B] pl-4 py-2.5 bg-[#F0F7F7]/60 rounded-r-xl text-sm sm:text-base text-slate-800 leading-relaxed">
              {pack.summary}
            </div>
          )}
        </header>

        {/* Metadata Pills */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'Age Range', value: `Ages ${pack.ageRange || '3–6'}` },
            { label: 'Level', value: pack.level || 'Beginner' },
            { label: 'Scope / Duration', value: pack.durationLabel || '1 Week / 5 Lessons' },
            { label: 'Prep Time', value: pack.prepTime || '5 min' },
            ...(pack.pdfPageCount
              ? [
                  {
                    label: 'Pack Breakdown',
                    value: `${pack.pdfPageCount}-page PDF · ${totalResourcesCount} resources`,
                  },
                ]
              : totalResourcesCount > 0
              ? [{ label: 'Included Items', value: `${totalResourcesCount} resources` }]
              : []),
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 shadow-2xs"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {item.label}
              </div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">{item.value}</div>
            </div>
          ))}
        </section>

        {pack.coverImageUrl && (
          <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-[#FAF8F3] shadow-2xs">
            <img
              src={pack.coverImageUrl}
              alt={`${pack.title} cover`}
              className="w-full h-auto object-cover"
            />
          </figure>
        )}

        {/* Download Box */}
        <ThemePackDownloadBox
          slug={pack.slug}
          title={pack.title}
          packPdfUrl={pack.packPdfUrl}
          packPdfA4Url={pack.packPdfA4Url}
        />

        {/* What's Inside This Pack */}
        {(pack.whatIsInside.length > 0 ||
          relatedLessonPlans.length > 0 ||
          relatedWorksheets.length > 0 ||
          relatedMiniBooks.length > 0 ||
          relatedSongs.length > 0 ||
          relatedListenPacks.length > 0 ||
          relatedGames.length > 0 ||
          relatedTools.length > 0) && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
            <h2 className="text-2xl font-extrabold text-slate-900 font-heading flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#2E6B6B]" />
              <span>What&apos;s Inside This Pack</span>
            </h2>

            {pack.whatIsInside.length > 0 && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {pack.whatIsInside.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Lesson Plans */}
            {relatedLessonPlans.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-[#2E6B6B]" />
                  <span>Lesson Plans</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {relatedLessonPlans.map((lp) => (
                    <Link
                      key={lp.slug}
                      href={`/lesson-plans/${lp.slug}`}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-[#2E6B6B] bg-slate-50/60 hover:bg-[#F0F7F7]/50 transition-colors"
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-900">{lp.title}</div>
                        <div className="text-xs text-slate-500">
                          Ages {lp.ageRange} · {lp.durationMinutes} min
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#2E6B6B] shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Mini Books & Songs */}
            {(relatedMiniBooks.length > 0 || relatedSongs.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedMiniBooks.map((mb) => (
                  <Link
                    key={mb.slug}
                    href={`/mini-books/${mb.slug}`}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:border-emerald-400 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                          Mini Book
                        </div>
                        <div className="text-sm font-bold text-slate-900">{mb.title}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-emerald-700 shrink-0" />
                  </Link>
                ))}
                {relatedSongs.map((song) => (
                  <Link
                    key={song.slug}
                    href={`/songs/${song.slug}`}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-rose-200 bg-rose-50/50 hover:border-rose-400 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Music className="w-4 h-4 text-rose-700 shrink-0" />
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                          Classroom Song
                        </div>
                        <div className="text-sm font-bold text-slate-900">{song.title}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-rose-700 shrink-0" />
                  </Link>
                ))}
              </div>
            )}

            {/* Audio / Games / Tools */}
            {(relatedListenPacks.length > 0 ||
              relatedGames.length > 0 ||
              relatedTools.length > 0) && (
              <div className="flex flex-wrap gap-2.5">
                {relatedListenPacks.map((lp) => (
                  <Link
                    key={lp.slug}
                    href={`/listen/${lp.slug}`}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F0F7F7] border border-[#cde0e0] hover:border-[#2E6B6B] text-xs font-bold text-[#2E6B6B] transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Audio: {lp.title}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                ))}
                {relatedGames.map((game) => (
                  <Link
                    key={game.slug}
                    href={`/games/${game.slug}`}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-50/70 border border-indigo-200 hover:border-indigo-400 text-xs font-bold text-indigo-800 transition-colors"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>Game: {game.title}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                ))}
                {relatedTools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={tool.path}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#2E6B6B] text-xs font-bold text-slate-800 hover:text-[#2E6B6B] transition-colors"
                  >
                    <Wrench className="w-3.5 h-3.5 text-[#2E6B6B]" />
                    <span>{tool.seoTitle}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                ))}
              </div>
            )}

            {/* Printable Worksheets */}
            {relatedWorksheets.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Included Printable Worksheets
                  </h3>
                  <p className="text-xs text-slate-600">
                    The combined pack PDF includes the core printable worksheets; all theme worksheets (including extra and bonus printables) are listed below for individual download.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {relatedWorksheets.map((ws, idx) => {
                    const isInPdf =
                      bundledSet.size > 0
                        ? bundledSet.has(ws.slug)
                        : pack.bundledWorksheetCount !== null &&
                          idx < pack.bundledWorksheetCount;
                    return (
                      <div key={ws.slug} className="space-y-1.5">
                        {hasBundledInfo && (
                          <div className="flex items-center">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isInPdf
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {isInPdf ? 'In PDF Pack' : 'Bonus Printable'}
                            </span>
                          </div>
                        )}
                        <WorksheetCard worksheet={toWorksheetCardItem(ws)} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Visual & Audio Vocabulary Cards */}
        {vocabularyGroups.length > 0 && (
          <LessonPlanVocabularySection groups={vocabularyGroups} />
        )}

        <AdUnit slotType="in-content" />

        {/* Preview Image (if uploaded and distinct from cover) */}
        {pack.previewImageUrl && pack.previewImageUrl !== pack.coverImageUrl && (
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 font-heading">
              Printable Pack Preview
            </h2>
            <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-[#FAF8F3] shadow-2xs">
              <img
                src={pack.previewImageUrl}
                alt={`${pack.title} printable preview`}
                className="w-full h-auto object-cover"
              />
            </figure>
          </section>
        )}

        {/* How to Use & Teacher Tips */}
        {(pack.howToUse || pack.teacherTips) && (
          <section className="grid grid-cols-1 gap-6">
            {pack.howToUse && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2">
                <h2 className="text-xl font-bold text-slate-900 font-heading">
                  How to Use This Theme Pack
                </h2>
                <div className="space-y-2">{renderSimpleMarkdown(pack.howToUse)}</div>
              </div>
            )}
            {pack.teacherTips && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2">
                <h2 className="text-xl font-bold text-slate-900 font-heading flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-amber-500" />
                  <span>Classroom Teacher Tips</span>
                </h2>
                <div className="space-y-2">{renderSimpleMarkdown(pack.teacherTips)}</div>
              </div>
            )}
          </section>
        )}

        {/* FAQs */}
        {pack.faqs.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
              Theme Pack FAQs
            </h2>
            <FAQAccordion items={pack.faqs} />
          </section>
        )}

        <NewsletterBox source={`theme-pack-${pack.slug}`} />

        <div className="pt-4 border-t border-slate-200">
          <Link
            href="/theme-packs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2E6B6B] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all theme packs</span>
          </Link>
        </div>
      </article>
    </div>
  );
}

export default function ThemePackDetailPage(props: ThemePackDetailProps) {
  return (
    <Suspense fallback={<div className="max-w-4xl mx-auto px-4 py-16" />}>
      <ThemePackDetailContent {...props} />
    </Suspense>
  );
}
