import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ThemePacksCatalogClient } from '@/components/ThemePacksCatalogClient';
import { AdUnit } from '@/components/AdUnit';
import { NewsletterBox } from '@/components/NewsletterBox';
import { fetchPublishedThemePacks } from '@/lib/theme-packs-store';
import { getSiteUrl } from '@/config/site';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-meta';
import { Sparkles } from 'lucide-react';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/theme-packs`;
const seoTitle = 'Free Preschool ESL Theme Packs | KinderESL';
const seoDescription =
  'Explore free preschool ESL theme packs for ages 3–6. Download complete bundles with lesson plans, printable worksheets, mini books, songs, audio, and games.';

export const metadata: Metadata = {
  title: {
    absolute: seoTitle,
  },
  description: seoDescription,
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: seoTitle,
    description: seoDescription,
    url: pageUrl,
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: seoTitle,
    description: seoDescription,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

async function ThemePacksIndexContent() {
  const packs = await fetchPublishedThemePacks();

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Free Preschool ESL Theme Packs',
      description: seoDescription,
      url: pageUrl,
      isAccessibleForFree: true,
      author: {
        '@type': 'Organization',
        name: 'KinderESL Teaching Team',
        url: siteUrl,
      },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: packs.length,
        itemListElement: packs.map((pack, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${siteUrl}/theme-packs/${pack.slug}`,
          name: pack.title,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Theme Packs', item: pageUrl },
      ],
    },
  ];

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Theme Packs' }]} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-12">
        <header className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>100% Free Complete Bundles · Instant PDF Downloads · No Sign-Up</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Preschool ESL Theme Packs
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Explore complete preschool ESL theme packs with printable US Letter and A4 worksheets, themed vocabulary audio, classroom games, and ready-to-use teaching resources. Each pack brings together a carefully selected collection of materials, with instant free downloads and no sign-up required.
          </p>
        </header>

        <ThemePacksCatalogClient packs={packs} />

        <AdUnit slotType="in-content" />

        <NewsletterBox source="theme-packs-hub" />
      </div>
    </div>
  );
}

export default function ThemePacksPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-16" />}>
      <ThemePacksIndexContent />
    </Suspense>
  );
}
