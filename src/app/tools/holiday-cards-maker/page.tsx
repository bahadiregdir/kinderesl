import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { HolidayCardsGenerator } from '@/components/HolidayCardsGenerator';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { fetchWorksheetsByTopic } from '@/lib/worksheets-store';
import { buildToolMetadata, buildToolWebAppSchema } from '@/data/tools';
import type { FAQItem } from '@/types/worksheet';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata = buildToolMetadata('holiday-cards-maker');

const cardsFaqs: FAQItem[] = [
  {
    question: 'Can I print personalized holiday cards or gift tags for my whole class?',
    answer:
      'Yes! Enter up to 32 student names—or load your saved roster from My Classes—to generate a multi-page PDF with each child’s name already filled in on "To:".',
  },
  {
    question: 'What is the difference between Greeting Cards (4/page) and Gift Tags (8/page)?',
    answer:
      'Greeting Cards place 4 larger cards per sheet with a custom message line, while Gift Tags place 8 compact tags per sheet with a hole-punch guide for ribbon or yarn.',
  },
  {
    question: 'Can I use this tool after the December holidays?',
    answer:
      'Yes! Switch presets anytime to Thank You, Happy Birthday, or Way to Go for year-round classroom celebrations and parent notes.',
  },
];

export default async function HolidayCardsToolPage() {
  const webAppSchema = buildToolWebAppSchema('holiday-cards-maker');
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
              { label: 'Holiday Cards & Gift Tags Maker' },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-14">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Holiday &amp; Classroom Celebrations · 4 Cards or 8 Tags/Page</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Printable Classroom Holiday Cards &amp; Gift Tags Maker
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Create Merry Christmas, Happy Holidays, Thank You, and Birthday classroom cards or hole-punched gift tags for up to 32 students in one US Letter or A4 PDF.
          </p>
        </header>

        <HolidayCardsGenerator />

        <AdUnit slotType="in-content" />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: '4 Cards or 8 Gift Tags Per Page',
              body: 'Every sheet includes crisp dashed cut lines, and gift tags include a neat hole-punch circle for tying onto treat bags or books.',
            },
            {
              title: 'Color or Color-Your-Own B&W',
              body: 'Print ready-to-give Full Color tags or switch to B&W Ink-Saver so kids can color their own holiday cards in class.',
            },
            {
              title: 'Holiday + Year-Round Presets',
              body: 'Includes Christmas, Winter Wishes, Thank You, Happy Birthday, and Way to Go presets for all-year classroom use.',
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

        <FAQAccordion items={cardsFaqs} title="Holiday Cards & Gift Tags FAQ" />
        <NewsletterBox source="tool-holiday-cards-maker" />
      </div>
    </div>
  );
}
