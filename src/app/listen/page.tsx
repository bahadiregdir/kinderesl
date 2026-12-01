import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ListenBoardClient } from '@/components/ListenBoardClient';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import {
  LISTEN_THEME_PACKS,
  getListenPackBySlug,
  listAllListenCards,
  resolveListenWords,
} from '@/lib/audio';
import { getSiteUrl, toAbsoluteAssetUrl } from '@/config/site';
import { buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';
import type { FAQItem } from '@/types/worksheet';
import { Volume2, ArrowRight } from 'lucide-react';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/listen`;
const ogImageUrl = toAbsoluteAssetUrl('/listen/opengraph-image', siteUrl);
const pageTitle = buildSeoTitle('ESL Picture Sound Library (176 Words)');
const pageDescription = buildSeoDescription(
  `Browse 176 free talking picture flashcards with clear English pronunciation, 0.75x slow ESL mode, and Listen & Find games across ${LISTEN_THEME_PACKS.length} preschool themes.`
);

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: pageUrl },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: pageUrl,
    type: 'website',
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: 'KinderESL Picture Sound Library — 176 Talking ESL Words',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description: pageDescription,
    images: [ogImageUrl],
  },
  robots: { index: true, follow: true },
};

const listenFaqs: FAQItem[] = [
  {
    question: 'How does the KinderESL Picture Sound Library work?',
    answer:
      'Tap any colorful illustration to hear clear English pronunciation from a friendly preschool teacher voice. Switch to 0.75× Slow mode for ESL beginners, use Play All for circle-time listening, or launch Listen & Find for an instant comprehension game.',
  },
  {
    question: 'Can I use these audio boards on a classroom Smartboard or phone?',
    answer:
      'Yes. Every sound board works right inside any phone, tablet, laptop, or interactive whiteboard browser with zero logins, zero student tracking, and fast CDN audio playback.',
  },
  {
    question: 'How do QR audio cards connect to printable worksheets?',
    answer:
      'Tools like our Elkonin Sound Boxes Generator can embed a Scan & Listen QR code directly on printed PDFs. Scanning it opens a custom Tap & Listen board containing only the words on that worksheet.',
  },
  {
    question: 'Can I print matching paper flashcards or bingo boards for these words?',
    answer:
      'Yes! Every illustration in this sound library matches our 181-drawing clipart set used in the Free Picture Flashcard Maker, Bingo Maker, I Spy Maker, and Foldable Mini-Book Maker.',
  },
];

async function ListenDynamicContent({
  searchParams,
}: {
  searchParams: Promise<{ w?: string; words?: string; title?: string; theme?: string }>;
}) {
  const sp = await searchParams;
  const rawList = (sp.w || sp.words || '').trim();
  const themeParam = (sp.theme || '').trim().toLowerCase();

  let title = (sp.title || '').trim() || 'Full ESL Picture Sound Library';
  let subtitle =
    'Search or filter all 176 talking picture words, or pick a theme pack below.';
  let activePackSlug: string | undefined = undefined;
  let enableSearchFilter = false;
  let items = rawList ? resolveListenWords(rawList.split(/[,|]+/)) : [];

  if (items.length === 0 && themeParam) {
    const pack = getListenPackBySlug(themeParam);
    if (pack) {
      title = (sp.title || '').trim() || pack.title;
      subtitle = pack.subtitle;
      items = pack.items;
      activePackSlug = themeParam;
    }
  }

  if (items.length === 0) {
    items = listAllListenCards();
    enableSearchFilter = true;
  }

  return (
    <ListenBoardClient
      title={title}
      subtitle={subtitle}
      items={items}
      activePackSlug={activePackSlug}
      enableSearchFilter={enableSearchFilter}
    />
  );
}

export default function ListenPage({
  searchParams,
}: {
  searchParams: Promise<{ w?: string; words?: string; title?: string; theme?: string }>;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: 'KinderESL Picture Sound Library',
    url: pageUrl,
    description: pageDescription,
    educationalUse: 'ESL Vocabulary & Pronunciation Practice',
    isAccessibleForFree: true,
    inLanguage: 'en-US',
    audience: {
      '@type': 'EducationalAudience',
      educationalRole: 'teacher',
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Picture Sound Library' }]} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12">
        <header className="max-w-3xl space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Volume2 className="w-3.5 h-3.5 text-[#2E6B6B]" />
            <span>176 Talking Picture Words · Normal &amp; 0.75× Slow ESL</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Preschool &amp; ESL Picture Sound Library
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Tap any illustration to hear clear, cheerful English pronunciation—built for smartboard warm-ups, ESL pronunciation practice, and QR-linked homework sheets.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-500">
              Loading 176 talking picture cards...
            </div>
          }
        >
          <ListenDynamicContent searchParams={searchParams} />
        </Suspense>

        <AdUnit slotType="in-content" />

        {/* Browse All 22 Theme Sound Packs */}
        <section className="space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
              Browse Audio Boards by Preschool Theme
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Open a focused theme board for circle time, smartboard review, or QR sharing with parents.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {LISTEN_THEME_PACKS.map((pack) => (
              <Link
                key={pack.slug}
                href={`/listen/${pack.slug}`}
                className="group p-4 rounded-2xl bg-white border border-slate-200 hover:border-[#2E6B6B] hover:shadow-xs transition-all flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 group-hover:text-[#2E6B6B] truncate">
                    {pack.title}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    Tap &amp; Listen Audio Board
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#2E6B6B] shrink-0" />
              </Link>
            ))}
          </div>
        </section>

        <div className="max-w-3xl">
          <FAQAccordion
            items={listenFaqs}
            title="Picture Sound Library FAQ"
          />
        </div>

        <NewsletterBox source="sound-library" />
      </div>
    </div>
  );
}
