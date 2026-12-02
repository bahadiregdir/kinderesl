import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SoundBoxesGenerator } from '@/components/SoundBoxesGenerator';
import { InlineWordAudioPill } from '@/components/InlineWordAudioPill';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import {
  SOUND_BOX_PACK_PAGES,
  getSoundBoxPackPage,
  hasEnoughSoundBoxContent,
} from '@/data/programmatic-tools';
import { SOUND_BOX_PRESETS } from '@/lib/sound-boxes-pdf';
import { fetchWorksheetsBySubject } from '@/lib/worksheets-store';
import { getWordAudioUrl } from '@/lib/audio';
import { getSiteUrl, siteConfig } from '@/config/site';
import { buildSeoDescription, buildSeoTitle, DEFAULT_OG_IMAGE } from '@/lib/seo-meta';
import type { FAQItem } from '@/types/worksheet';
import { Sparkles, Volume2, Layers, Lightbulb, ArrowRight, AlertCircle } from 'lucide-react';

interface Props {
  params: Promise<{ pack: string }>;
}

export async function generateStaticParams() {
  return SOUND_BOX_PACK_PAGES.map((item) => ({ pack: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pack } = await params;
  const data = getSoundBoxPackPage(pack);
  if (!data) {
    return { title: 'Page not found', robots: { index: false, follow: true } };
  }

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/tools/sound-boxes-maker/${data.slug}`;
  const title = buildSeoTitle(data.seoTitle);
  const description = buildSeoDescription(data.description);
  const indexable = hasEnoughSoundBoxContent(data);

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: data.title,
      description,
      url: pageUrl,
      type: 'website',
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: data.title,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
    robots: { index: indexable, follow: true },
  };
}

export default async function SoundBoxesPackPage({ params }: Props) {
  const { pack } = await params;
  const data = getSoundBoxPackPage(pack);
  if (!data) notFound();

  const preset = SOUND_BOX_PRESETS.find((p) => p.id === data.presetId);
  const presetWords = preset?.clipartIds || [];
  const phonicsWorksheets = (await fetchWorksheetsBySubject('phonics')).slice(0, 4);
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/tools/sound-boxes-maker/${data.slug}`;

  const faqs: FAQItem[] = [
    {
      question: `How do I use ${data.title} in small-group phonics?`,
      answer: data.teachingTip,
    },
    {
      question: 'Can students listen to the words on their own?',
      answer:
        'Yes! Leave "Include Audio QR Code" checked before downloading so learners can scan the sheet and hear native pronunciation for every picture word.',
    },
    {
      question: 'Can I switch between blank boxes and letter scaffolds?',
      answer:
        'Yes. Inside the generator above, switch between Blank Boxes, First Sound Given, and Vowel Given scaffolds in one click.',
    },
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: data.title,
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
              { label: 'Elkonin Sound Boxes', href: '/tools/sound-boxes-maker' },
              { label: data.title },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Free Printable · {data.focusSkill}</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            {data.title}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">{data.description}</p>
        </header>

        <SoundBoxesGenerator initialPresetId={data.presetId} />

        {/* Server-rendered Phonics Teaching Guide (>= 300 unique words) */}
        <section className="space-y-8">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-2xl font-bold text-slate-900 font-heading">
              How {data.title} Work in Phonics Centers
            </h2>
            <p className="text-sm text-slate-600 mt-1">{data.howItWorks}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#FAF8F3] border border-[#e5dec9] space-y-2.5">
              <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#2E6B6B]" />
                <span>Included Word Families</span>
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                {data.wordFamilies.map((wf) => (
                  <li key={wf}>• {wf}</li>
                ))}
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-[#F0F7F7] border border-[#d0e3e3] space-y-3">
              <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#2E6B6B]" />
                <span>Tap &amp; Hear Pack Audio</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {presetWords.map((w) => (
                  <InlineWordAudioPill key={w} word={w} audioUrl={getWordAudioUrl(w)} />
                ))}
              </div>
              <Link
                href="/listen/cvc"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline"
              >
                <span>Open CVC Sound Library</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-2.5">
              <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-[#F2B544]" />
                <span>Small-Group Teaching Tip</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{data.teachingTip}</p>
            </div>
          </div>

          {/* 12-Word Segmentation Table */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 font-heading">
              {data.wordSegmentations.length} Word Segmentations for {data.title}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
              {data.wordSegmentations.map((entry) => (
                <div
                  key={entry.word}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-slate-900 capitalize">{entry.word}</p>
                    <p className="text-[#2E6B6B] font-medium">{entry.sounds.join(' · ')}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-600 shrink-0">
                    {entry.boxes} boxes
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 3-Step Routine & Common Mistakes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-3">
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                3-Step Classroom Sound-Mapping Routine
              </h3>
              <ol className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed list-decimal pl-5">
                {data.routineSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="p-6 rounded-2xl bg-amber-50/50 border border-amber-200/70 space-y-3">
              <h3 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>Common Mistakes to Watch For</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed list-disc pl-5">
                {data.commonMistakes.map((mistake, idx) => (
                  <li key={idx}>{mistake}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 font-heading">
              More Elkonin Sound Box Sets
            </h2>
            <Link
              href="/tools/sound-boxes-maker"
              className="text-xs font-bold text-[#2E6B6B] hover:underline"
            >
              All presets &amp; custom builder →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {SOUND_BOX_PACK_PAGES.map((item) => (
              <Link
                key={item.slug}
                href={`/tools/sound-boxes-maker/${item.slug}`}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  item.slug === data.slug
                    ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#2E6B6B] hover:text-[#2E6B6B]'
                }`}
              >
                {item.title.replace(' Elkonin Sound Boxes', '').replace(' Sound Boxes', '')}
              </Link>
            ))}
          </div>
        </section>

        <AdUnit slotType="in-content" />

        {phonicsWorksheets.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 font-heading">
              Related Phonics Worksheets
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {phonicsWorksheets.map((ws) => (
                <WorksheetCard key={ws.slug} worksheet={ws} />
              ))}
            </div>
          </section>
        )}

        <FAQAccordion items={faqs} title={`${data.title} FAQs`} />
        <NewsletterBox source={`tool-soundboxes-${data.slug}`} />
      </div>
    </div>
  );
}
