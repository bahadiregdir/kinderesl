import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ListenBoardClient } from '@/components/ListenBoardClient';
import { AdUnit } from '@/components/AdUnit';
import { NewsletterBox } from '@/components/NewsletterBox';
import {
  LISTEN_THEME_PACKS,
  getListenPackBySlug,
  resolveListenWords,
} from '@/lib/audio';
import { fetchWorksheetBySlug } from '@/lib/worksheets-store';
import { getSiteUrl, toAbsoluteAssetUrl } from '@/config/site';
import { buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';
import { Volume2, Wrench, ArrowRight } from 'lucide-react';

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
      robots: { index: true, follow: true },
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

async function ListenSlugContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pack = getListenPackBySlug(slug);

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
    <>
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
        />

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
              Browse all 176 words →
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

        <NewsletterBox source={`listen-${slug}`} />
      </div>
    </>
  );
}

export default function ListenPackPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div>
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-sm text-slate-500">
            Loading audio cards...
          </div>
        }
      >
        <ListenSlugContent params={params} />
      </Suspense>
    </div>
  );
}
