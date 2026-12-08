import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SightWordGenerator } from '@/components/SightWordGenerator';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { fetchWorksheetsBySubject } from '@/lib/worksheets-store';
import { buildToolMetadata, buildToolWebAppSchema } from '@/data/tools';
import type { FAQItem } from '@/types/worksheet';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata = buildToolMetadata('sight-word-maker');

const sightWordFaqs: FAQItem[] = [
  {
    question: 'What activities are included on each Sight Word Practice page?',
    answer:
      'Every word gets its own full page with 4 sections: Read & Color It, 4-line Trace & Write It, a 24-word Find & Circle grid (8 matches), and Cut & Paste scrambled letter tiles (or a sentence writing line).',
  },
  {
    question: 'Can I generate a multi-page PDF for my whole weekly word list?',
    answer:
      'Yes! Enter up to 8 sight words separated by commas or new lines, or pick a Dolch/Fry preset, and download one ready-to-print PDF packet.',
  },
  {
    question: 'Does it work with US Letter and A4 paper?',
    answer:
      'Yes. Switch between US Letter (8.5×11") and A4 (210×297mm) anytime before downloading or printing.',
  },
];

export default async function SightWordToolPage() {
  const phonicsWorksheets = (await fetchWorksheetsBySubject('phonics')).slice(0, 4);
  const webAppSchema = buildToolWebAppSchema('sight-word-maker');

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
              { label: 'Sight Word Practice Maker' },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-14">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Early Reading · Read, Trace, Find &amp; Build</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Sight Word Practice Worksheet Generator
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Type up to 8 high-frequency words or pick a Dolch/Fry preset to generate multi-page Read, Trace, Find &amp; Circle, and Cut &amp; Paste PDF packets in seconds.
          </p>
        </header>

        <SightWordGenerator />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: 'Literacy Tip 1 · Rainbow Color First',
              text: 'Have learners trace inside the large Section 1 word with 3 different crayon colors while saying the word aloud.',
            },
            {
              step: 'Literacy Tip 2 · Dot or Circle in the Grid',
              text: 'Students can circle the 8 target words in Section 3 or dab them with a bingo marker for extra fine-motor fun.',
            },
            {
              step: 'Literacy Tip 3 · Cut & Glue Check',
              text: 'Ask kids to read the scrambled letters, arrange them inside the glue boxes, and check spelling before gluing.',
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

        {phonicsWorksheets.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
                  Related Phonics &amp; Reading Printables
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Combine sight word packets with beginning sounds and CVC phonics sheets.
                </p>
              </div>
              <Link
                href="/worksheets/phonics"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline"
              >
                <span>All phonics sheets</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {phonicsWorksheets.map((ws) => (
                <WorksheetCard key={ws.slug} worksheet={ws} />
              ))}
            </div>
          </section>
        )}

        <div className="max-w-3xl">
          <FAQAccordion items={sightWordFaqs} title="Sight Word Practice Maker FAQ" />
        </div>

        <NewsletterBox source="tool-sight-word-maker" />
      </div>
    </div>
  );
}
