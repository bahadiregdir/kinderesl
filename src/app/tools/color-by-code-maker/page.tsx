import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ColorByCodeGenerator } from '@/components/ColorByCodeGenerator';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { fetchWorksheetsByTopic } from '@/lib/worksheets-store';
import { buildToolMetadata, buildToolWebAppSchema } from '@/data/tools';
import type { FAQItem } from '@/types/worksheet';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata = buildToolMetadata('color-by-code-maker');

const colorByCodeFaqs: FAQItem[] = [
  {
    question: 'Can I enter my own classroom sight words or CVC words?',
    answer:
      'Yes! Select Sight Words mode and type any 5 short words (up to 8 characters each) into the color key—for example: the, see, red, cat, go.',
  },
  {
    question: 'Are there non-Christmas templates for use after December?',
    answer:
      'Yes. In addition to Christmas Tree and Holiday Gift Box, you can switch anytime to Friendly Snowman (Winter), Rainbow & Sun, or Space Rocket for year-round centers.',
  },
  {
    question: 'How do pre-readers know which color to use?',
    answer:
      'Leave "Color dots in key (Pre-K)" checked so a colored circle appears beside each code word or number—children can match the color visually even before reading color words.',
  },
];

export default async function ColorByCodeToolPage() {
  const webAppSchema = buildToolWebAppSchema('color-by-code-maker');
  const winterWorksheets = (await fetchWorksheetsByTopic('winter')).slice(0, 4);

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
              { label: 'Color by Sight Word & Number Maker' },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-14">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Holiday &amp; Year-Round · Sight Words, Numbers &amp; Letters</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Color by Sight Word &amp; Number Worksheet Maker
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Create custom Christmas Tree, Gift Box, Snowman, Rainbow, and Space Rocket color-by-code printables with your own sight words, numbers, or alphabet letters in US Letter or A4 PDF.
          </p>
        </header>

        <ColorByCodeGenerator />

        <AdUnit slotType="in-content" />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Custom Sight Words, Numbers or Letters',
              body: 'Switch between 1–5 number recognition, A–E letters, or your own weekly Dolch/CVC words in one click.',
            },
            {
              title: 'Crisp Vector Outlines',
              body: 'Every coloring region is rendered as clean vector lines so printed pages never pixelate on classroom printers.',
            },
            {
              title: 'Christmas + Year-Round Themes',
              body: 'Use Christmas Tree and Gift Box in December, then switch to Snowman, Rainbow, or Rocket all year long.',
            },
          ].map((card) => (
            <div key={card.title} className="p-5 rounded-2xl bg-white border border-slate-200 space-y-2">
              <h2 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2E6B6B] shrink-0" />
                <span>{card.title}</span>
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">{card.body}</p>
            </div>
          ))}
        </section>

        {winterWorksheets.length > 0 && (
          <section className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-xl font-bold text-slate-900 font-heading">
                Related Winter &amp; Holiday Printables
              </h2>
              <Link
                href="/topics/winter"
                className="text-xs font-bold text-[#2E6B6B] hover:underline inline-flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {winterWorksheets.map((ws) => (
                <WorksheetCard key={ws.slug} worksheet={ws} />
              ))}
            </div>
          </section>
        )}

        <FAQAccordion items={colorByCodeFaqs} title="Color by Code Maker FAQ" />
        <NewsletterBox source="tool-color-by-code-maker" />
      </div>
    </div>
  );
}
