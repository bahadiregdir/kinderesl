import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { RollAndGraphGenerator } from '@/components/RollAndGraphGenerator';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { fetchWorksheetsBySubject } from '@/lib/worksheets-store';
import { buildToolMetadata, buildToolWebAppSchema } from '@/data/tools';
import { CLIPART_COUNT } from '@/lib/clipart';
import type { FAQItem } from '@/types/worksheet';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata = buildToolMetadata('roll-and-graph-maker');

const rollGraphFaqs: FAQItem[] = [
  {
    question: 'How do students play Roll & Graph in preschool or ESL class?',
    answer:
      'Give each child or pair one 6-sided die and crayons. Students roll the die, name the matching English picture aloud, and color one square up from the bottom until one column reaches the top.',
  },
  {
    question: 'Can I print Roll & Graph sheets in black & white to save ink?',
    answer:
      'Yes! Switch Clipart Color Mode to Ink-Saver B&W so students can color both the graph squares and the picture icons themselves.',
  },
  {
    question: 'Does this generator support A4 paper as well as US Letter?',
    answer:
      'Yes. Choose US Letter (8.5×11") or A4 (210×297mm) before downloading or printing directly from your browser.',
  },
];

export default async function RollAndGraphToolPage() {
  const mathWorksheets = (await fetchWorksheetsBySubject('numbers-counting')).slice(0, 4);
  const webAppSchema = buildToolWebAppSchema('roll-and-graph-maker');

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
              { label: 'Roll & Graph Maker' },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-14">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Dice Math &amp; ESL Vocabulary · 6, 8 &amp; 10 Rows</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Roll &amp; Graph Worksheet Generator
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Pick 2 to 6 pictures from {CLIPART_COUNT} drawings to build custom Roll &amp; Graph PDF worksheets with die faces, optional English labels, and Most/Least math prompts.
          </p>
        </header>

        <RollAndGraphGenerator />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: 'Classroom Tip 1 · Say It Before Coloring',
              text: 'Ask learners to say the English word or full sentence ("I rolled three—cow!") before coloring a box.',
            },
            {
              step: 'Classroom Tip 2 · 6 Rows for Ages 3–4',
              text: 'Use 6 rows for quick 5-minute warm-ups, or 10 rows when Kindergarten math centers need longer counting practice.',
            },
            {
              step: 'Classroom Tip 3 · Compare Most & Least',
              text: 'Leave the reflection bar enabled so students practice counting totals and comparing tallest vs. shortest columns.',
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

        {mathWorksheets.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
                  Related Early Math Printables
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Pair Roll &amp; Graph sheets with counting and number sense worksheets.
                </p>
              </div>
              <Link
                href="/worksheets/numbers-counting"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline"
              >
                <span>All numbers &amp; math sheets</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {mathWorksheets.map((ws) => (
                <WorksheetCard key={ws.slug} worksheet={ws} />
              ))}
            </div>
          </section>
        )}

        <div className="max-w-3xl">
          <FAQAccordion items={rollGraphFaqs} title="Roll & Graph Maker FAQ" />
        </div>

        <NewsletterBox source="tool-roll-and-graph-maker" />
      </div>
    </div>
  );
}
