import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { MiniBooksCatalogClient } from '@/components/MiniBooksCatalogClient';
import { AdUnit } from '@/components/AdUnit';
import { NewsletterBox } from '@/components/NewsletterBox';
import { fetchPublishedMiniBooks } from '@/lib/mini-books-store';
import { getSiteUrl } from '@/config/site';
import { DEFAULT_OG_IMAGE, buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';
import { Sparkles } from 'lucide-react';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/mini-books`;
const pageTitle = buildSeoTitle('Free Printable Foldable Mini Books (Pre-K & K)');
const pageDescription = buildSeoDescription(
  'Free printable foldable mini books for preschool, kindergarten, and ESL teachers. One-sheet 8-page booklets in US Letter & A4 with vocabulary and folding steps.'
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

async function MiniBooksIndexContent() {
  const books = await fetchPublishedMiniBooks();

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#collection`,
    name: 'Free Printable Foldable Mini Books',
    description: pageDescription,
    url: pageUrl,
    isPartOf: { '@id': `${siteUrl}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: books.length,
      itemListElement: books.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${siteUrl}/mini-books/${b.slug}`,
        name: b.title,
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
          <Breadcrumbs items={[{ label: 'Mini Books' }]} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>One-Sheet Printable Readers · No Login Required</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Printable Foldable Mini Books
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Print, fold, and read! Our free printable foldable mini books help preschool and kindergarten teachers build early reading confidence, vocabulary, and fine-motor skills using just a single sheet of paper.
          </p>
        </header>

        <MiniBooksCatalogClient books={books} />

        <AdUnit slotType="in-content" />
        <NewsletterBox source="mini-books-hub" />
      </div>
    </div>
  );
}

export default function MiniBooksPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Loading mini books...
        </div>
      }
    >
      <MiniBooksIndexContent />
    </Suspense>
  );
}
