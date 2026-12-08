import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ListenBoardClient } from '@/components/ListenBoardClient';
import { WorksheetCard } from '@/components/WorksheetCard';
import { AdUnit } from '@/components/AdUnit';
import { NewsletterBox } from '@/components/NewsletterBox';
import {
  LISTEN_THEME_PACKS,
  LISTEN_WORD_COUNT,
  getListenPackBySlug,
  resolveListenWords,
} from '@/lib/audio';
import {
  getListenThemeEnrichment,
  isListenThemeIndexable,
} from '@/data/listen-enrichment';
import { fetchAllWorksheets, fetchWorksheetBySlug } from '@/lib/worksheets-store';
import { getSiteUrl, toAbsoluteAssetUrl } from '@/config/site';
import { buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';
import { Volume2, Wrench, ArrowRight, BookOpen, Lightbulb } from 'lucide-react';

export function generateStaticParams() {
  return LISTEN_THEME_PACKS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/listen/${slug}`;
  const listenOgUrl = toAbsoluteAssetUrl('/listen/opengraph-image', siteUrl);
  const pack = getListenPackBySlug(slug);
  if (pack) {
    const rawTitle =
      `${pack.title} Audio Cards`.length <= 48
        ? `${pack.title} Audio Cards`
        : pack.title;
    const title = buildSeoTitle(rawTitle);
    const desc = buildSeoDescription(
      `${pack.subtitle} Free preschool & ESL audio flashcards with 0.75x slow pronunciation and Listen & Find game.`
    );
    const indexable = isListenThemeIndexable(slug, pack.items.length);
    return {
      title,
      description: desc,
      alternates: { canonical: pageUrl },
      openGraph: {
        title,
        description: desc,
        url: pageUrl,
        type: 'website',
        images: [
          {
            url: listenOgUrl,
            width: 1200,
            height: 630,
            alt: `${pack.title} — KinderESL Audio Cards`,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description: desc,
        images: [listenOgUrl],
      },
      robots: { index: indexable, follow: true },
    };
  }
  const ws = await fetchWorksheetBySlug(slug);
  if (ws) {
    const title = buildSeoTitle(`${ws.title} Audio`);
    const desc = buildSeoDescription(
      `Tap and listen to English vocabulary words from ${ws.title}.`
    );
    return {
      title,
      description: desc,
      alternates: { canonical: pageUrl },
      openGraph: {
        title,
        description: desc,
        url: pageUrl,
        type: 'website',
        images: [listenOgUrl],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description: desc,
        images: [listenOgUrl],
      },
      robots: { index: true, follow: true },
    };
  }
  return { title: buildSeoTitle('Picture Sound Library') };
}

export default async function ListenPackPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pack = getListenPackBySlug(slug);
  const allWorksheets = await fetchAllWorksheets();

  let title = '';
  let subtitle = '';
  let items = pack?.items ?? [];

  if (pack) {
    title = pack.title;
    subtitle = pack.subtitle;
  } else {
    const ws = await fetchWorksheetBySlug(slug);
    if (!ws) notFound();
    items = resolveListenWords(ws.vocabulary || []);
    if (items.length === 0) notFound();
    title = ws.title;
    subtitle = `Tap any picture from ${ws.title} to hear its English pronunciation.`;
  }

  const enrichment = getListenThemeEnrichment(slug);
  const itemWordsSet = new Set(items.map((it) => it.word.toLowerCase()));
  const topicSet = new Set((enrichment?.topicSlugs || [slug]).map((s) => s.toLowerCase()));

  const relatedWorksheets = [...allWorksheets]
    .map((ws) => {
      let score = 0;
      if (ws.topics.some((t) => topicSet.has(t.toLowerCase()))) score += 5;
      for (const v of ws.vocabulary || []) {
        if (itemWordsSet.has(v.toLowerCase())) score += 2;
      }
      if (ws.slug === slug) score += 6;
      return { ws, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.ws);

  const fallbackWorksheets =
    relatedWorksheets.length > 0 ? relatedWorksheets : allWorksheets.slice(0, 3);

  const toolThemeSlug = slug === 'household' ? 'cvc' : slug;
  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: `${title} — ESL Picture Audio Cards`,
    url: `${siteUrl}/listen/${slug}`,
    description: subtitle,
    isAccessibleForFree: true,
    inLanguage: 'en-US',
  };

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
              { label: 'Sound Library', href: '/listen' },
              { label: title },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-10">
        <header className="max-w-3xl space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Volume2 className="w-3.5 h-3.5 text-[#2E6B6B]" />
            <span>Picture Sound Library · {items.length} Talking Cards</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            {title} — Talking Picture Cards
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {subtitle}
          </p>
        </header>

        <ListenBoardClient
          title={title}
          subtitle={subtitle}
          items={items}
          activePackSlug={slug}
          hideThemeTabs={true}
        />

        {/* Server-rendered Circle Time Guide, Word List & Sentence Frames */}
        <section className="space-y-8">
          <div className="p-6 rounded-2xl bg-[#FAF8F3] border border-[#e5dec9] space-y-3">
            <h2 className="text-xl font-bold text-slate-900 font-heading flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#2E6B6B]" />
              <span>How to Use {title} in ESL Circle Time</span>
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {enrichment
                ? enrichment.circleTimeIntro
                : `Use these ${items.length} spoken picture cards during circle time or small-group review. Play each word at normal speed first, then switch to 0.75x slow ESL mode so beginners hear every syllable cleanly before repeating the phrase aloud.`}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-4">
              <h2 className="text-lg font-bold text-slate-900 font-heading">
                Word List &amp; Oral Sentence Frames ({items.length} Words)
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                {items.map((item) => {
                  const frame = enrichment
                    ? enrichment.sentencePattern(item.word)
                    : `I see a ${item.word.toLowerCase()}.`;
                  return (
                    <li
                      key={item.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <span className="font-bold text-[#2E6B6B] capitalize">
                        {item.word}:
                      </span>{' '}
                      <span>{frame}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-4">
              <h2 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-[#F2B544]" />
                <span>3 Classroom Activities for {title}</span>
              </h2>
              <ol className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed list-decimal pl-5">
                {(enrichment?.activities || [
                  `Listen & Point: Play one card from ${title} and ask learners to point to the matching illustration on the board or on printed flashcards.`,
                  `Echo at 0.75x Speed: Switch to slow ESL mode so beginners can clap each syllable and repeat the full sentence frame together.`,
                  `Listen & Find Review: Launch Listen & Find mode at the end of circle time for a quick no-stress comprehension check.`,
                ]).map((act, idx) => (
                  <li key={idx}>{act}</li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <AdUnit slotType="in-content" />

        {/* Print Matching PDFs for this Theme */}
        <section className="p-6 rounded-2xl bg-[#F0F7F7]/80 border border-[#d0e3e3] space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#2E6B6B]" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                Print Matching {title} PDFs
              </h2>
            </div>
            <Link
              href="/listen"
              className="text-xs font-bold text-[#2E6B6B] hover:underline"
            >
              Browse all {LISTEN_WORD_COUNT} words →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { href: `/tools/flashcard-maker?theme=${toolThemeSlug}`, label: 'Picture Flashcards PDF' },
              { href: `/tools/bingo-maker?theme=${toolThemeSlug}`, label: 'Picture Bingo Cards' },
              { href: `/tools/i-spy-maker?theme=${toolThemeSlug}`, label: 'I Spy & Count PDF' },
              { href: `/tools/mini-book-maker?theme=${toolThemeSlug}`, label: 'Foldable Mini-Book' },
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-[#2E6B6B] text-xs font-bold text-slate-800 hover:text-[#2E6B6B] flex items-center justify-between transition-colors"
              >
                <span>{tool.label}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ))}
          </div>
        </section>

        {/* Related Worksheets */}
        {fallbackWorksheets.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 font-heading">
              Related Printable Worksheets for {title}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {fallbackWorksheets.map((ws) => (
                <WorksheetCard key={ws.slug} worksheet={ws} />
              ))}
            </div>
          </section>
        )}

        {/* Compact Theme Directory */}
        <section className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 font-heading">
            More Sound Library Themes
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {LISTEN_THEME_PACKS.map((p) => (
              <Link
                key={p.slug}
                href={`/listen/${p.slug}`}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  p.slug === slug
                    ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#2E6B6B] hover:text-[#2E6B6B]'
                }`}
              >
                {p.title}
              </Link>
            ))}
          </div>
        </section>

        <NewsletterBox source={`listen-${slug}`} />
      </div>
    </div>
  );
}
