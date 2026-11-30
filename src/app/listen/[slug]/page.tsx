import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ListenBoardClient } from '@/components/ListenBoardClient';
import {
  LISTEN_THEME_PACKS,
  getListenPackBySlug,
  resolveListenWords,
} from '@/lib/audio';
import { fetchWorksheetBySlug } from '@/lib/worksheets-store';
import { buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';
import { Volume2 } from 'lucide-react';

export function generateStaticParams() {
  return LISTEN_THEME_PACKS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pack = getListenPackBySlug(slug);
  if (pack) {
    return {
      title: buildSeoTitle(`${pack.title} — Tap & Listen Audio`),
      description: buildSeoDescription(pack.subtitle),
      robots: { index: true, follow: true },
    };
  }
  const ws = await fetchWorksheetBySlug(slug);
  if (ws) {
    return {
      title: buildSeoTitle(`${ws.title} — Audio Companion`),
      description: buildSeoDescription(
        `Tap and listen to English vocabulary words from ${ws.title}.`
      ),
      robots: { index: true, follow: true },
    };
  }
  return { title: buildSeoTitle('Tap & Listen Audio') };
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

  return (
    <>
      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Tap & Listen', href: '/listen' },
              { label: title },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
        <header className="max-w-3xl space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Volume2 className="w-3.5 h-3.5 text-[#2E6B6B]" />
            <span>QR Audio Companion · Tap &amp; Listen</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            {title} — Audio Cards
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
