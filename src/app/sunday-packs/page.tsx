import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, Download, Sparkles, ArrowRight } from 'lucide-react';
import { fetchPublishedSundayPacks } from '@/lib/sunday-packs-store';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { getSiteUrl } from '@/config/site';
import { DEFAULT_OG_IMAGE, buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';

const siteUrl = getSiteUrl();
const canonicalUrl = `${siteUrl}/sunday-packs`;
const pageTitle = buildSeoTitle('Weekly Sunday Packs — Free ESL & Pre-K PDFs');
const pageDescription = buildSeoDescription(
  'Download free weekly Sunday Pack printable PDF bundles for preschool, kindergarten, and ESL classrooms. Subscribers get early access every Sunday.'
);

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: canonicalUrl,
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  robots: { index: true, follow: true },
};

async function SundayPacksList() {
  const packs = await fetchPublishedSundayPacks();

  if (packs.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#b9d4d4] bg-white p-8 sm:p-10 text-center space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0F7F7] text-[#2E6B6B] text-xs font-extrabold">
          <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
          <span>Every Sunday for Subscribers · Live Here Every Monday</span>
        </span>
        <h2 className="text-xl font-extrabold text-slate-900 font-heading">
          Our First Sunday Pack Goes Live This Monday!
        </h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Join our free teacher newsletter below to receive every weekly Sunday Pack directly in your inbox before it arrives on the site on Monday.
        </p>
        <div className="pt-2">
          <Link
            href="/worksheets"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-sm font-bold"
          >
            <span>Browse All Printable Worksheets</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {packs.map((pack) => (
        <article
          key={pack.slug}
          className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
        >
          <div>
            {pack.coverImageUrl && (
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden border-b border-slate-100">
                <img
                  src={pack.coverImageUrl}
                  alt={pack.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F0F7F7] text-[#2E6B6B] text-[11px] font-bold border border-[#cde0e0]">
                  <Sparkles className="w-3 h-3 text-[#F2B544]" />
                  <span>{pack.theme || 'Weekly Sunday Pack'}</span>
                </span>
                <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(pack.publishAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 font-heading leading-snug">
                <Link href={`/sunday-packs/${pack.slug}`} className="hover:text-[#2E6B6B] transition-colors">
                  {pack.title}
                </Link>
              </h2>
              {pack.subtitle && (
                <p className="text-xs font-semibold text-[#2E6B6B]">{pack.subtitle}</p>
              )}
              <p className="text-sm text-slate-600 leading-relaxed">{pack.description}</p>
              <p className="text-xs text-slate-500 font-medium">
                {pack.pages} {pack.pages === 1 ? 'Page' : 'Pages'} · {pack.ages}
              </p>
            </div>
          </div>

          <div className="px-5 pb-5 pt-1 flex items-center gap-2">
            <Link
              href={`/sunday-packs/${pack.slug}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-extrabold transition-colors"
            >
              <span>View Pack</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={pack.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F2B544] hover:bg-[#e5a635] text-slate-950 text-xs font-extrabold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function SundayPacksPage() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <div className="space-y-4">
        <Breadcrumbs items={[{ label: 'Sunday Packs', href: '/sunday-packs' }]} />
        <div className="max-w-3xl space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0F7F7] text-[#2E6B6B] text-xs font-extrabold border border-[#cde0e0]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Free Weekly Classroom Bundles</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-heading tracking-tight">
            Weekly Sunday Packs
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Every Sunday, our education team emails a fresh themed printable PDF bundle to newsletter subscribers—and every Monday, it unlocks here for everyone.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="py-12 text-center text-sm text-slate-500">
            Loading Sunday Packs...
          </div>
        }
      >
        <SundayPacksList />
      </Suspense>

      <AdUnit slotType="in-content" />

      <NewsletterBox source="sunday-packs" />
    </main>
  );
}
