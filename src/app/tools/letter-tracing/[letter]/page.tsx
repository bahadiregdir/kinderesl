import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { LetterTracingGenerator } from '@/components/LetterTracingGenerator';
import { InlineWordAudioPill } from '@/components/InlineWordAudioPill';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import {
  LETTER_PAGES,
  getLetterPage,
  hasEnoughLetterContent,
} from '@/data/programmatic-tools';
import { fetchAllWorksheets } from '@/lib/worksheets-store';
import { getWordAudioUrl } from '@/lib/audio';
import { getSiteUrl, siteConfig } from '@/config/site';
import { buildSeoDescription, buildSeoTitle, DEFAULT_OG_IMAGE } from '@/lib/seo-meta';
import type { FAQItem } from '@/types/worksheet';
import { Sparkles, ArrowLeft, ArrowRight, Volume2, PenTool, Lightbulb, Layers } from 'lucide-react';

interface Props {
  params: Promise<{ letter: string }>;
}

export async function generateStaticParams() {
  return LETTER_PAGES.map((item) => ({ letter: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { letter } = await params;
  const data = getLetterPage(letter);
  if (!data) {
    return { title: 'Page not found', robots: { index: false, follow: true } };
  }

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/tools/letter-tracing/${data.slug}`;
  const title = buildSeoTitle(`Letter ${data.letter} Tracing Worksheet Maker (Free PDF)`);
  const description = buildSeoDescription(
    `Free printable Letter ${data.letter} (${data.letter}${data.lower}) tracing worksheet generator with starting dots, stroke order guide, ${data.soundLabel} phonics words, and US Letter & A4 PDF download.`
  );
  const indexable = hasEnoughLetterContent(data);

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
    robots: { index: indexable, follow: true },
  };
}

export default async function SingleLetterTracingPage({ params }: Props) {
  const { letter } = await params;
  const data = getLetterPage(letter);
  if (!data) notFound();

  const idx = LETTER_PAGES.findIndex((item) => item.slug === data.slug);
  const prevLetter = idx > 0 ? LETTER_PAGES[idx - 1] : null;
  const nextLetter = idx < LETTER_PAGES.length - 1 ? LETTER_PAGES[idx + 1] : null;

  const allWorksheets = await fetchAllWorksheets();
  const anchorSet = new Set(data.anchorWords.map((w) => w.toLowerCase()));
  const letterToken = `letter ${data.lower}`;
  const matchedWorksheets = allWorksheets.filter((ws) => {
    const titleLower = ws.title.toLowerCase();
    const slugLower = ws.slug.toLowerCase();
    const hasVocab = (ws.vocabulary || []).some((v) => anchorSet.has(v.toLowerCase()));
    return (
      titleLower.includes(letterToken) ||
      slugLower.includes(`letter-${data.lower}`) ||
      hasVocab
    );
  });
  const relatedWorksheets = (
    matchedWorksheets.length >= 2
      ? matchedWorksheets
      : [
          ...matchedWorksheets,
          ...allWorksheets.filter(
            (w) =>
              w.subject === 'alphabet' &&
              !matchedWorksheets.some((m) => m.slug === w.slug)
          ),
        ]
  ).slice(0, 4);

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/tools/letter-tracing/${data.slug}`;

  const faqs: FAQItem[] = [
    {
      question: `How do you teach preschoolers to write the letter ${data.letter}?`,
      answer: `Uppercase ${data.letter}: ${data.upperStrokeCue} Lowercase ${data.lower}: ${data.lowerStrokeCue}`,
    },
    {
      question: `What sound does the letter ${data.letter} make in beginner phonics?`,
      answer: `The letter ${data.letter} commonly represents ${data.soundLabel}. ${data.phonicsTip}`,
    },
    {
      question: `How can I stop students from confusing ${data.confusablePair.letters}?`,
      answer: data.confusablePair.tip,
    },
    {
      question: `Can I print Letter ${data.letter} in both US Letter and A4?`,
      answer:
        'Yes. Choose US Letter (8.5×11") or ISO A4 inside the generator above before downloading your free printable PDF.',
    },
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `Letter ${data.letter} Tracing Worksheet Generator`,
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
              { label: 'Letter Tracing', href: '/tools/letter-tracing' },
              { label: `Letter ${data.letter}` },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Free Printable · Letter {data.letter}{data.lower} · {data.soundLabel}</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Letter {data.letter} Tracing Worksheet Maker
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Generate a custom printable PDF for the letter <strong>{data.letter} ({data.letter}{data.lower})</strong> with starting dots, dashed midlines, and phonics anchors—ready for preschool and kindergarten handwriting practice.
          </p>
        </header>

        <LetterTracingGenerator initialLetters={[data.letter]} />

        {/* Server-rendered Teaching Letter X Section (>= 300 unique words) */}
        <section className="space-y-8">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-2xl font-bold text-slate-900 font-heading">
              Teaching Letter {data.letter} ({data.letter}{data.lower}) in Preschool &amp; ESL
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Practical stroke-order cues, reversal prevention ({data.confusablePair.letters}), spoken word models, and age-band adaptations for {data.soundLabel}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#FAF8F3] border border-[#e5dec9] space-y-3">
              <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                <PenTool className="w-4 h-4 text-[#2E6B6B]" />
                <span>Letter {data.letter}{data.lower} Stroke Order</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                <strong>Uppercase {data.letter}:</strong> {data.upperStrokeCue}
              </p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                <strong>Lowercase {data.lower}:</strong> {data.lowerStrokeCue}
              </p>
              <p className="text-xs text-slate-700 leading-relaxed pt-2 border-t border-[#e5dec9]">
                <strong>Avoiding {data.confusablePair.letters} confusion:</strong> {data.confusablePair.tip}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F0F7F7] border border-[#d0e3e3] space-y-3">
              <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#2E6B6B]" />
                <span>Phonics Sound &amp; Audio Words</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{data.phonicsTip}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {data.anchorWords.map((w) => (
                  <InlineWordAudioPill key={w} word={w} audioUrl={getWordAudioUrl(w)} />
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-3">
              <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-[#F2B544]" />
                <span>Classroom Routine Tip</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{data.classroomActivity}</p>
              <Link
                href="/listen"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline pt-1"
              >
                <span>Open Picture Sound Library</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* 4-Step Mini Lesson + Example Words */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-4">
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                4-Step Letter {data.letter} Mini Lesson
              </h3>
              <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <li><strong>1. See:</strong> {data.miniLesson.see}</li>
                <li><strong>2. Say:</strong> {data.miniLesson.say}</li>
                <li><strong>3. Air-Trace:</strong> {data.miniLesson.airTrace}</li>
                <li><strong>4. Trace on Paper:</strong> {data.miniLesson.trace}</li>
              </ol>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-4">
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                {data.exampleWords.length} Letter {data.letter} Vocabulary Words &amp; Sentence Frames
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                {data.exampleWords.map((item) => (
                  <li key={item.word} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="font-bold text-[#2E6B6B] capitalize">{item.word}:</span>{' '}
                    <span>{item.frame}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Age-Differentiated Extensions */}
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#2E6B6B]" />
              <span>Differentiating Letter {data.letter} by Age Band</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <div className="p-4 rounded-xl bg-white border border-slate-200/70">
                <p className="font-bold text-slate-900 mb-1">Ages 3–4 (Preschool)</p>
                <p>{data.ageExtensions.age3to4}</p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-slate-200/70">
                <p className="font-bold text-slate-900 mb-1">Ages 4–5 (Pre-K)</p>
                <p>{data.ageExtensions.age4to5}</p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-slate-200/70">
                <p className="font-bold text-slate-900 mb-1">Ages 5–6 (Kindergarten)</p>
                <p>{data.ageExtensions.age5to6}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Prev / Next + A-Z Index */}
        <section className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {prevLetter ? (
              <Link
                href={`/tools/letter-tracing/${prevLetter.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E6B6B] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous: Letter {prevLetter.letter}</span>
              </Link>
            ) : (
              <span />
            )}
            <Link
              href="/tools/letter-tracing"
              className="text-xs font-bold text-slate-600 hover:text-[#2E6B6B]"
            >
              Full A–Z Multi-Letter Generator
            </Link>
            {nextLetter ? (
              <Link
                href={`/tools/letter-tracing/${nextLetter.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E6B6B] hover:underline"
              >
                <span>Next: Letter {nextLetter.letter}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <span />
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200/70">
            {LETTER_PAGES.map((item) => (
              <Link
                key={item.slug}
                href={`/tools/letter-tracing/${item.slug}`}
                className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center border transition-colors ${
                  item.slug === data.slug
                    ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#2E6B6B] hover:text-[#2E6B6B]'
                }`}
              >
                {item.letter}
              </Link>
            ))}
          </div>
        </section>

        <AdUnit slotType="in-content" />

        {relatedWorksheets.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 font-heading">
              Related Alphabet &amp; Letter {data.letter} Worksheets
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedWorksheets.map((ws) => (
                <WorksheetCard key={ws.slug} worksheet={ws} />
              ))}
            </div>
          </section>
        )}

        <FAQAccordion items={faqs} title={`Letter ${data.letter} Tracing FAQs`} />
        <NewsletterBox source={`tool-letter-${data.letter.toLowerCase()}`} />
      </div>
    </div>
  );
}
