import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { NumberTracingGenerator } from '@/components/NumberTracingGenerator';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { NUMBER_PAGES, getNumberPage } from '@/data/programmatic-tools';
import { fetchWorksheetsBySubject } from '@/lib/worksheets-store';
import { getSiteUrl, siteConfig } from '@/config/site';
import { buildSeoDescription, buildSeoTitle, DEFAULT_OG_IMAGE } from '@/lib/seo-meta';
import type { FAQItem } from '@/types/worksheet';
import { Sparkles, ArrowLeft, ArrowRight, Hash, Lightbulb, Grid } from 'lucide-react';

interface Props {
  params: Promise<{ number: string }>;
}

export async function generateStaticParams() {
  return NUMBER_PAGES.map((item) => ({ number: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { number } = await params;
  const data = getNumberPage(number);
  if (!data) {
    return { title: 'Page not found', robots: { index: false, follow: true } };
  }

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/tools/number-tracing/${data.slug}`;
  const title = buildSeoTitle(`Number ${data.num} (${data.word}) Tracing Worksheet PDF`);
  const description = buildSeoDescription(
    `Free printable Number ${data.num} (${data.word}) tracing worksheet maker with ten-frame counting boxes, number word practice, formation rhyme, and US Letter & A4 PDF.`
  );

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title,
      description,
      url: pageUrl,
      type: 'website',
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
    robots: { index: true, follow: true },
  };
}

export default async function SingleNumberTracingPage({ params }: Props) {
  const { number } = await params;
  const data = getNumberPage(number);
  if (!data) notFound();

  const idx = NUMBER_PAGES.findIndex((item) => item.slug === data.slug);
  const prevNum = idx > 0 ? NUMBER_PAGES[idx - 1] : null;
  const nextNum = idx < NUMBER_PAGES.length - 1 ? NUMBER_PAGES[idx + 1] : null;

  const countingWorksheets = (await fetchWorksheetsBySubject('numbers-counting')).slice(0, 4);
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/tools/number-tracing/${data.slug}`;

  const faqs: FAQItem[] = [
    {
      question: `How do you teach preschoolers to write the number ${data.num}?`,
      answer: `Use a simple formation rhyme while tracing from the starting dot: "${data.rhyme}"`,
    },
    {
      question: `Why does the Number ${data.num} worksheet include a ten-frame?`,
      answer: data.mathTip,
    },
    {
      question: `Can I combine Number ${data.num} with numbers 1–10 in one PDF?`,
      answer:
        'Yes! Simply toggle additional numbers or click the 1–10 preset inside the generator above to download a multi-page counting packet.',
    },
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `Number ${data.num} Tracing Worksheet Generator`,
    url: pageUrl,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: siteConfig.legalName },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Teacher Tools', href: '/tools' },
              { label: 'Number Tracing', href: '/tools/number-tracing' },
              { label: `Number ${data.num} (${data.word})` },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Free Printable · Number {data.num} · Ten-Frame Ready</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Number {data.num} ({data.word}) Tracing Worksheet Maker
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Print a custom <strong>Number {data.num}</strong> handwriting &amp; counting sheet with starting dots, number word tracing (<em>{data.word.toLowerCase()}</em>), and a visual ten-frame for preschool and kindergarten math centers.
          </p>
        </header>

        <NumberTracingGenerator initialNumbers={[data.num]} />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-[#FAF8F3] border border-[#e5dec9] space-y-2.5">
            <h2 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <Hash className="w-4 h-4 text-[#2E6B6B]" />
              <span>Number {data.num} Formation Rhyme</span>
            </h2>
            <p className="text-xs text-slate-700 leading-relaxed italic">“{data.rhyme}”</p>
          </div>

          <div className="p-6 rounded-2xl bg-[#F0F7F7] border border-[#d0e3e3] space-y-2.5">
            <h2 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <Grid className="w-4 h-4 text-[#2E6B6B]" />
              <span>Ten-Frame Math Sense</span>
            </h2>
            <p className="text-xs text-slate-700 leading-relaxed">{data.mathTip}</p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-2.5">
            <h2 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[#F2B544]" />
              <span>Hands-On Counting Prompt</span>
            </h2>
            <p className="text-xs text-slate-700 leading-relaxed">{data.countingPrompt}</p>
          </div>
        </section>

        <section className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {prevNum ? (
              <Link
                href={`/tools/number-tracing/${prevNum.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E6B6B] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous: Number {prevNum.num}</span>
              </Link>
            ) : (
              <span />
            )}
            <Link
              href="/tools/number-tracing"
              className="text-xs font-bold text-slate-600 hover:text-[#2E6B6B]"
            >
              Full 0–20 Number Generator
            </Link>
            {nextNum ? (
              <Link
                href={`/tools/number-tracing/${nextNum.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E6B6B] hover:underline"
              >
                <span>Next: Number {nextNum.num}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <span />
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200/70">
            {NUMBER_PAGES.map((item) => (
              <Link
                key={item.slug}
                href={`/tools/number-tracing/${item.slug}`}
                className={`px-3 h-8 rounded-lg text-xs font-bold flex items-center justify-center border transition-colors ${
                  item.slug === data.slug
                    ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#2E6B6B] hover:text-[#2E6B6B]'
                }`}
              >
                {item.num}
              </Link>
            ))}
          </div>
        </section>

        <AdUnit slotType="in-content" />

        {countingWorksheets.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 font-heading">
              Related Numbers &amp; Counting Worksheets
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {countingWorksheets.map((ws) => (
                <WorksheetCard key={ws.slug} worksheet={ws} />
              ))}
            </div>
          </section>
        )}

        <FAQAccordion items={faqs} title={`Number ${data.num} Tracing FAQs`} />
        <NewsletterBox source={`tool-number-${data.num}`} />
      </div>
    </div>
  );
}
