import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SentenceBuilderGenerator } from '@/components/SentenceBuilderGenerator';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { fetchWorksheetsBySubject } from '@/lib/worksheets-store';
import { buildToolMetadata, buildToolWebAppSchema } from '@/data/tools';
import type { FAQItem } from '@/types/worksheet';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata = buildToolMetadata('sentence-builder-maker');

const sentenceFaqs: FAQItem[] = [
  {
    question: 'How many words work best per sentence for Kindergarten and ESL?',
    answer:
      'Short 4-to-6 word sentences with clear picture clues (like "I see a big cow.") give early readers just enough challenge without overwhelming scissor tiles.',
  },
  {
    question: 'Are the cut-out word tiles automatically shuffled?',
    answer:
      'Yes! Each sentence row shuffles its word tiles automatically, and you can click Reshuffle Tiles anytime for a fresh order.',
  },
  {
    question: 'Can I turn off the handwriting line below the glue boxes?',
    answer:
      'Yes. Uncheck "Include handwriting write-it line" if you want a pure cut-and-glue reading activity for Pre-K.',
  },
];

export default async function SentenceBuilderToolPage() {
  const vocabWorksheets = (await fetchWorksheetsBySubject('vocabulary')).slice(0, 4);
  const webAppSchema = buildToolWebAppSchema('sentence-builder-maker');

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />

      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Teacher Tools', href: '/tools' },
              { label: 'Cut & Paste Sentence Builder' },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-14">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Early Reading &amp; Syntax · Cut, Glue &amp; Write</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Cut &amp; Paste Sentence Builder Worksheet Generator
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Turn any 3 beginner sentences into illustrated cut-and-paste sentence scramble PDFs complete with picture clues, glue boxes, and 4-line writing guides.
          </p>
        </header>

        <SentenceBuilderGenerator />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: 'Syntax Tip 1 · Spot Capital & Period',
              text: 'Teach young readers to look for the capital letter first and the period (.) last when arranging cut word tiles.',
            },
            {
              step: 'Syntax Tip 2 · Point & Read Before Glue',
              text: 'Have students read their arranged sentence aloud to a partner before gluing so they catch word-order slips.',
            },
            {
              step: 'Syntax Tip 3 · Copy with Finger Spaces',
              text: 'The 4-line guide below each sentence helps learners copy their glued sentence using neat finger spaces.',
            },
          ].map((tip) => (
            <div
              key={tip.step}
              className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-[#2E6B6B]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{tip.step}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{tip.text}</p>
            </div>
          ))}
        </section>

        <AdUnit slotType="in-content" />

        {vocabWorksheets.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
                  Related Vocabulary Printables
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Pair sentence building with picture vocabulary and matching worksheets.
                </p>
              </div>
              <Link
                href="/worksheets/vocabulary"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline"
              >
                <span>All vocabulary sheets</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {vocabWorksheets.map((ws) => (
                <WorksheetCard key={ws.slug} worksheet={ws} />
              ))}
            </div>
          </section>
        )}

        <div className="max-w-3xl">
          <FAQAccordion items={sentenceFaqs} title="Sentence Builder Maker FAQ" />
        </div>

        <NewsletterBox source="tool-sentence-builder-maker" />
      </div>
    </div>
  );
}
