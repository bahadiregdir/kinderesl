import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { AdUnit } from '@/components/AdUnit';
import { NewsletterBox } from '@/components/NewsletterBox';
import { fetchPublishedSongs } from '@/lib/songs-store';
import { getSiteUrl } from '@/config/site';
import { DEFAULT_OG_IMAGE, buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';
import { Music, Sparkles, Clock, ArrowRight } from 'lucide-react';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/songs`;
const pageTitle = buildSeoTitle('Preschool ESL Songs & Action Chants for Teachers');
const pageDescription = buildSeoDescription(
  'Teacher-tested preschool & kindergarten ESL songs with printable lyrics, TPR hand motions, target vocabulary, and matching classroom worksheets.'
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
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description: pageDescription,
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: { index: true, follow: true },
};

function formatDuration(seconds: number | null): string | null {
  if (!seconds || seconds <= 0) return null;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

async function SongsIndexContent() {
  const songs = await fetchPublishedSongs();

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#collection`,
    name: 'Preschool ESL Songs & Action Chants for Teachers',
    description: pageDescription,
    url: pageUrl,
    isPartOf: { '@id': `${siteUrl}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: songs.length,
      itemListElement: songs.map((song, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${siteUrl}/songs/${song.slug}`,
        name: song.title,
      })),
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Songs' }]} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Circle Time Music · Lyrics, Hand Motions &amp; Teaching Notes</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Preschool &amp; Kindergarten ESL Songs for Teachers
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Ready-to-teach classroom songs and action chants designed for early childhood educators and homeschooling parents. Every song page includes printable lyrics, line-by-line TPR hand motions, target vocabulary, and matching printable worksheets.
          </p>
        </header>

        {songs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center space-y-3">
            <Music className="w-8 h-8 text-[#2E6B6B] mx-auto" />
            <h2 className="text-lg font-bold text-slate-900 font-heading">
              Classroom Song Guides Coming Soon
            </h2>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              Our teaching team is preparing new circle-time songs with printable lyrics and TPR hand motions. In the meantime, explore our Picture Sound Library or Smartboard Games.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/listen"
                className="px-4 py-2 rounded-xl bg-[#2E6B6B] text-white text-xs font-bold hover:bg-[#245656] transition-colors"
              >
                Explore Sound Library
              </Link>
              <Link
                href="/worksheets"
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-bold hover:bg-slate-50 transition-colors"
              >
                Browse Worksheets
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {songs.map((song) => {
              const thumb =
                song.coverImageUrl?.trim() ||
                (song.youtubeId
                  ? `https://i.ytimg.com/vi/${encodeURIComponent(song.youtubeId)}/hqdefault.jpg`
                  : '');
              const duration = formatDuration(song.durationSeconds);

              return (
                <Link
                  key={song.slug}
                  href={`/songs/${song.slug}`}
                  className="group rounded-2xl border border-slate-200/90 hover:border-[#2E6B6B] hover:shadow-md transition-all bg-white overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-video w-full bg-slate-100 overflow-hidden border-b border-slate-100">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={song.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#F0F7F7] text-[#2E6B6B]">
                          <Music className="w-10 h-10" />
                        </div>
                      )}
                      {duration && (
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-slate-900/80 text-white text-[11px] font-bold inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{duration}</span>
                        </span>
                      )}
                    </div>

                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        {song.topic && (
                          <span className="font-bold uppercase tracking-wider text-[#2E6B6B] bg-[#F0F7F7] px-2.5 py-0.5 rounded-full border border-[#d0e3e3]">
                            {song.topic.replace(/-/g, ' ')}
                          </span>
                        )}
                        {song.ageRange && (
                          <span className="font-semibold text-slate-500">
                            Ages {song.ageRange}
                          </span>
                        )}
                      </div>

                      <h2 className="text-lg font-bold text-slate-900 group-hover:text-[#2E6B6B] transition-colors font-heading line-clamp-2">
                        {song.title}
                      </h2>

                      {song.metaDescription && (
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {song.metaDescription}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex items-center justify-between text-xs font-bold text-[#2E6B6B]">
                    <span>Lyrics &amp; Hand Motions</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <AdUnit slotType="in-content" />
        <NewsletterBox source="songs-hub" />
      </div>
    </div>
  );
}

export default function SongsIndexPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Loading songs...
        </div>
      }
    >
      <SongsIndexContent />
    </Suspense>
  );
}
