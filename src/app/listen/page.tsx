import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ListenBoardClient } from '@/components/ListenBoardClient';
import {
  getListenPackBySlug,
  resolveListenWords,
} from '@/lib/audio';
import { buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';
import { Volume2 } from 'lucide-react';

export const metadata: Metadata = {
  title: buildSeoTitle('Tap & Listen Picture Audio Cards'),
  description: buildSeoDescription(
    'Tap any preschool or ESL picture card to hear clear English pronunciation, slow 0.75x audio, and play Listen & Find.'
  ),
  robots: { index: true, follow: true },
};

async function ListenDynamicContent({
  searchParams,
}: {
  searchParams: Promise<{ w?: string; words?: string; title?: string; theme?: string }>;
}) {
  const sp = await searchParams;
  const rawList = (sp.w || sp.words || '').trim();
  const themeParam = (sp.theme || '').trim().toLowerCase();

  let title = (sp.title || '').trim() || 'Farm Animals';
  let subtitle = 'Tap any picture card to hear its English word aloud.';
  let activePackSlug: string | undefined = undefined;
  let items = rawList
    ? resolveListenWords(rawList.split(/[,|]+/))
    : [];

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
    const fallback = getListenPackBySlug('farm')!;
    title = (sp.title || '').trim() || fallback.title;
    subtitle = fallback.subtitle;
    items = fallback.items;
    activePackSlug = 'farm';
  }

  return (
    <ListenBoardClient
      title={title}
      subtitle={subtitle}
      items={items}
      activePackSlug={activePackSlug}
    />
  );
}

export default function ListenPage({
  searchParams,
}: {
  searchParams: Promise<{ w?: string; words?: string; title?: string; theme?: string }>;
}) {
  return (
    <div>
      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Tap & Listen Audio' }]} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
        <header className="max-w-3xl space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Volume2 className="w-3.5 h-3.5 text-[#2E6B6B]" />
            <span>QR Audio Companion · Tap &amp; Listen</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Tap &amp; Listen ESL Picture Cards
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Tap any colorful picture below to hear clear English pronunciation—switch to 0.75× slow speed or play Listen &amp; Find together.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-500">
              Loading audio cards...
            </div>
          }
        >
          <ListenDynamicContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
