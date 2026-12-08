import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DotMarkerGenerator } from '@/components/DotMarkerGenerator';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { fetchWorksheetsBySubject } from '@/lib/worksheets-store';
import { buildToolMetadata, buildToolWebAppSchema } from '@/data/tools';
import type { FAQItem } from '@/types/worksheet';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata = buildToolMetadata('dot-marker-maker');

const dotMarkerFaqs: FAQItem[] = [
  {
    question: 'What is the difference between Dauber (Lg) and Q-Tip (Sm) dot sizes?',
    answer:
      'Dauber (Lg) creates wide circles sized for standard preschool bingo daubers and dot markers. Q-Tip (Sm) creates smaller circles ideal for Q-tip paint dabbing, stickers, or pom-pom tweezers.',
  },
  {
    question: 'Can I make Do-A-Dot pages for numbers and short CVC words too?',
    answer:
      'Yes! Enter any combination of letters (like Aa, Bb), numbers (1–10), or short words (cat, dog) separated by commas to build up to 10 pages in one PDF.',
  },
  {
    question: 'Can I turn off the bottom tracing row for toddlers?',
    answer:
      'Yes. Uncheck "Include bottom handwriting tracing row" for ages 2–3 who are only practicing dot markers and stickers.',
  },
];

export default async function DotMarkerToolPage() {
  const alphabetWorksheets = (await fetchWorksheetsBySubject('alphabet')).slice(0, 4);
  const webAppSchema = buildToolWebAppSchema('dot-marker-maker');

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
              { label: 'Do-A-Dot Marker Maker' },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-14">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Fine Motor &amp; Pre-K · Bingo Daubers, Q-Tips &amp; Stickers</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Do-A-Dot &amp; Dot Marker Worksheet Generator
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Turn any letters, numbers, or short words into circle-filled Do-A-Dot PDF worksheets sized for bingo daubers or Q-tip painting in US Letter and A4.
          </p>
        </header>

        <DotMarkerGenerator />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: 'Fine Motor Tip 1 · No Paint? Use Stickers!',
              text: 'Round office dot stickers fit neatly inside the circles for zero-mess quiet table centers and travel activities.',
            },
            {
              step: 'Fine Motor Tip 2 · Pom-Pom Tweezers',
              text: 'Laminate the printed sheet and have kids place colorful pom-poms into each circle using plastic kid tweezers.',
            },
            {
              step: 'Fine Motor Tip 3 · Say the Sound per Dab',
              text: 'Encourage learners to chant the letter sound ("/a/, /a/, /a/") every time they dab a circle.',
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

        {alphabetWorksheets.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
                  Related Alphabet &amp; Fine-Motor Printables
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Pair Do-A-Dot pages with letter recognition and tracing sheets.
                </p>
              </div>
              <Link
                href="/worksheets/alphabet"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline"
              >
                <span>All alphabet sheets</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {alphabetWorksheets.map((ws) => (
                <WorksheetCard key={ws.slug} worksheet={ws} />
              ))}
            </div>
          </section>
        )}

        <div className="max-w-3xl">
          <FAQAccordion items={dotMarkerFaqs} title="Do-A-Dot Marker Maker FAQ" />
        </div>

        <NewsletterBox source="tool-dot-marker-maker" />
      </div>
    </div>
  );
}
