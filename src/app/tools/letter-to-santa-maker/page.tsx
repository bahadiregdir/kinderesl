import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { LetterToSantaGenerator } from '@/components/LetterToSantaGenerator';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { fetchWorksheetsByTopic } from '@/lib/worksheets-store';
import { buildToolMetadata, buildToolWebAppSchema } from '@/data/tools';
import type { FAQItem } from '@/types/worksheet';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata = buildToolMetadata('letter-to-santa-maker');

const santaFaqs: FAQItem[] = [
  {
    question: 'Can preschoolers who cannot write sentences yet use this Letter to Santa?',
    answer:
      'Yes! Choose the Picture Wish List layout for ages 3–5. Children trace their dotted name at the top, check up to 3 picture wishes (book, blocks, robot, doll, crayons, gift), and draw one special wish in the large sketch box.',
  },
  {
    question: 'Can I print personalized Santa letters for my entire class at once?',
    answer:
      'Yes. Enter up to 30 student names separated by commas—or click your saved class in My Classes—to download one multi-page PDF with every child’s dotted name already placed on their sheet.',
  },
  {
    question: 'Does this work in both US Letter and A4 paper sizes?',
    answer:
      'Yes. Switch between US Letter (8.5×11 in) and A4 anytime, and choose Full Color or B&W Ink-Saver mode for easy classroom coloring.',
  },
];

export default async function LetterToSantaToolPage() {
  const webAppSchema = buildToolWebAppSchema('letter-to-santa-maker');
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
              { label: 'Letter to Santa Maker' },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-14">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Holiday Printable · Tracing Name + Picture Wish List</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Printable Letter to Santa &amp; Picture Wish List Maker
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Create personalized Dear Santa letters with dotted name tracing, preschool picture wish checkboxes, or kindergarten writing lines—individually or for up to 30 students in one US Letter or A4 PDF.
          </p>
        </header>

        <LetterToSantaGenerator />

        <AdUnit slotType="in-content" />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Dotted Name Tracing Built In',
              body: 'Every sheet automatically turns each student’s name into preschool-friendly dashed letter strokes with green starting dots.',
            },
            {
              title: 'Picture Wishes for Pre-Writers',
              body: 'Non-writers ages 3–5 simply check, color, and draw their wishes while practicing fine-motor pencil control and English vocabulary.',
            },
            {
              title: '1-Click My Classes Batch PDF',
              body: 'Load your saved classroom roster in one click to print 30 personalized letters in seconds—zero login or server upload.',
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
                Matching Winter &amp; Holiday Printables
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

        <FAQAccordion items={santaFaqs} title="Letter to Santa Maker FAQ" />
        <NewsletterBox source="tool-letter-to-santa-maker" />
      </div>
    </div>
  );
}
