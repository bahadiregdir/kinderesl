import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import {
  fetchAllSundayPacks,
  fetchSundayPackBySlug,
} from '@/lib/sunday-packs-store';
import { fetchAllWorksheets } from '@/lib/worksheets-store';
import { toWorksheetCardItem } from '@/lib/worksheet-slim';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { NewsletterBox } from '@/components/NewsletterBox';
import { SundayPackDownloadButton } from '@/components/SundayPackDownloadButton';
import { FeedbackTrigger } from '@/components/FeedbackTrigger';
import { WorksheetCard } from '@/components/WorksheetCard';
import { AdUnit } from '@/components/AdUnit';
import { getSiteUrl } from '@/config/site';
import { DEFAULT_OG_IMAGE, buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const packs = await fetchAllSundayPacks();
  if (packs.length === 0) {
    return [{ slug: '__placeholder__' }];
  }
  return packs.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const pack = await fetchSundayPackBySlug(slug);

  if (!pack) {
    return {
      title: 'Sunday Pack Not Found',
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/sunday-packs/${pack.slug}`;
  const seoTitle = buildSeoTitle(pack.title);
  const seoDescription = buildSeoDescription(pack.description);

  return {
    title: seoTitle,
    description: seoDescription,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url: pageUrl,
      type: 'article',
      images: [pack.coverImageUrl ? { url: pack.coverImageUrl } : DEFAULT_OG_IMAGE],
    },
    robots: pack.isLiveOnSite
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

async function SundayPackDetailContent({ params }: PageProps) {
  const { slug } = await params;
  const [pack, allWorksheets] = await Promise.all([
    fetchSundayPackBySlug(slug),
    fetchAllWorksheets(),
  ]);

  if (!pack) notFound();

  const themeTokens = (pack.theme || pack.title)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);

  const relatedWorksheets = allWorksheets
    .map((ws) => {
      const hay = `${ws.title} ${ws.slug} ${ws.subject} ${(ws.keywords ?? []).join(' ')}`.toLowerCase();
      const score = themeTokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
      return { ws, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => toWorksheetCardItem(x.ws));

  const defaultThankYou =
    'Thank you for teaching with KinderESL! Every Sunday Pack is crafted to save you prep time and bring joyful, low-stress English practice into your classroom or home.';

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <div className="space-y-4">
        <Breadcrumbs
          items={[
            { label: 'Sunday Packs', href: '/sunday-packs' },
            { label: pack.title, href: `/sunday-packs/${pack.slug}` },
          ]}
        />

        {!pack.isLiveOnSite && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>
              Subscriber Early Access — Scheduled to unlock publicly on{' '}
              {new Date(pack.publishAt).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>
        )}
      </div>

      {/* Hero Section */}
      <section className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8 items-center">
          <div className={pack.coverImageUrl ? 'md:col-span-7 space-y-4' : 'md:col-span-12 space-y-4'}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0F7F7] text-[#2E6B6B] text-xs font-extrabold border border-[#cde0e0]">
                <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
                <span>{pack.theme || 'Weekly Sunday Pack'}</span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                {pack.ages}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                {pack.pages} {pack.pages === 1 ? 'Page' : 'Pages'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 font-heading tracking-tight">
              {pack.title}
            </h1>

            {pack.subtitle && (
              <p className="text-base sm:text-lg font-semibold text-[#2E6B6B]">
                {pack.subtitle}
              </p>
            )}

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {pack.intro || pack.description}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <SundayPackDownloadButton
                packSlug={pack.slug}
                label="Download the complete pack"
                pdfUrl={pack.pdfUrl}
                pdfUrlA4={pack.pdfUrlA4}
                variant="primary"
              />
              <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {pack.pdfUrlA4 ? 'US Letter & A4 Ready · 100% Free PDF' : 'US Letter · 100% Free PDF'}
              </span>
            </div>
          </div>

          {pack.coverImageUrl && (
            <div className="md:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-2xs">
                <img
                  src={pack.coverImageUrl}
                  alt={pack.title}
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Individual Activity Cards */}
      {pack.items.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-heading flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#2E6B6B]" />
              <span>Activities Included in This Pack ({pack.items.length})</span>
            </h2>
          </div>

          <div className="space-y-5">
            {pack.items.map((item, idx) => (
              <article
                key={item.slug || idx}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  {item.thumbUrl && (
                    <div className="md:col-span-4">
                      <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                        <img
                          src={item.thumbUrl}
                          alt={item.title}
                          className="w-full h-auto object-cover"
                        />
                      </div>
                    </div>
                  )}

                  <div className={item.thumbUrl ? 'md:col-span-8 space-y-3' : 'md:col-span-12 space-y-3'}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#2E6B6B]">
                          Activity {idx + 1}
                        </span>
                        <h3 className="text-lg font-extrabold text-slate-900 font-heading">
                          {item.title}
                        </h3>
                      </div>
                      <SundayPackDownloadButton
                        packSlug={pack.slug}
                        itemSlug={item.slug}
                        label="Download PDF"
                        pdfUrl={item.pdfUrl}
                        pdfUrlA4={item.pdfUrlA4}
                        variant="secondary"
                      />
                    </div>

                    {item.description && (
                      <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                    )}

                    {item.howTo && (
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-700 leading-relaxed">
                        <strong className="text-slate-900 block mb-1">How to use:</strong>
                        {item.howTo}
                      </div>
                    )}

                    {item.skills.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-700 mr-1">Skills:</span>
                        {item.skills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F0F7F7] text-[#2E6B6B] border border-[#cde0e0] text-[11px] font-semibold"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {item.tip && (
                      <div className="flex items-start gap-2 rounded-xl bg-amber-50/70 border border-amber-200/80 p-3 text-xs text-amber-950">
                        <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <strong>Tip:</strong> {item.tip}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Thank You Note */}
      <section className="rounded-2xl bg-[#F0F7F7] border border-[#cde0e0] p-6 space-y-2">
        <p className="text-sm text-slate-700 leading-relaxed">
          {pack.thankYouNote || defaultThankYou}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-extrabold text-[#2E6B6B]">
              — KinderESL Teaching Team
            </p>
            <a
              href="https://www.instagram.com/kinder_esl/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-slate-600 hover:text-[#2E6B6B] underline underline-offset-2"
            >
              Follow @kinder_esl on Instagram
            </a>
          </div>
          <FeedbackTrigger
            pagePath={`/sunday-packs/${pack.slug}`}
            pageContext={`Sunday Pack: ${pack.title}`}
            label="Share feedback on this pack"
          />
        </div>
      </section>

      {/* Banner Ad Slot */}
      <AdUnit slotType="in-content" />

      {/* Weekly Newsletter */}
      <section className="space-y-3">
        <div className="text-center space-y-1">
          <h2 className="text-lg font-extrabold text-slate-900 font-heading">
            A new pack every Sunday
          </h2>
          <p className="text-xs text-slate-600">
            Get next Sunday’s printable bundle delivered straight to your inbox before it unlocks on the site.
          </p>
        </div>
        <NewsletterBox source={`sunday-pack-${pack.slug}`} />
      </section>

      {/* Related Worksheets */}
      {relatedWorksheets.length > 0 && (
        <section className="space-y-4 pt-2">
          <h2 className="text-lg font-extrabold text-slate-900 font-heading">
            Related Printable Worksheets
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedWorksheets.map((ws) => (
              <WorksheetCard key={ws.slug} worksheet={ws} />
            ))}
          </div>
        </section>
      )}

      <div className="pt-2">
        <Link
          href="/sunday-packs"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2E6B6B] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all Sunday Packs</span>
        </Link>
      </div>
    </main>
  );
}

export default function SundayPackDetailPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Loading Sunday Pack...
        </div>
      }
    >
      <SundayPackDetailContent {...props} />
    </Suspense>
  );
}
