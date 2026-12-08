import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CertificateGenerator } from '@/components/CertificateGenerator';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { buildToolMetadata, buildToolWebAppSchema } from '@/data/tools';
import type { FAQItem } from '@/types/worksheet';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata = buildToolMetadata('certificate-maker');

const certificateFaqs: FAQItem[] = [
  {
    question: 'Can I generate certificates for my whole class in one PDF?',
    answer:
      'Yes! Paste up to 30 student names separated by commas or new lines and download one landscape PDF with a personalized certificate page for every child.',
  },
  {
    question: 'Which border style saves the most printer ink?',
    answer:
      'Select the B&W border style to print crisp black-and-white certificates on colored cardstock or let kids color the mascot themselves.',
  },
  {
    question: 'Does it support A4 landscape paper?',
    answer:
      'Yes. Switch Paper (Landscape) between US Letter and A4 anytime before downloading.',
  },
];

export default function CertificateToolPage() {
  const webAppSchema = buildToolWebAppSchema('certificate-maker');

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
              { label: 'Award Certificate Maker' },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-14">
        <header className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Classroom Celebrations · Batch Up to 30 Kids</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Printable Classroom Award Certificate Maker
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Create Star of the Week, Alphabet Master, Reading Superstar, and 100 Days of School certificates for one child or an entire class list of up to 30 students.
          </p>
        </header>

        <CertificateGenerator />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: 'Teacher Tip 1 · Print on Colored Cardstock',
              text: 'Use the B&W theme on pastel yellow or mint cardstock for instant award-ceremony flair with minimal ink.',
            },
            {
              step: 'Teacher Tip 2 · Friday Star of the Week',
              text: 'Keep a batch of personalized certificates ready for Friday circle time to celebrate kindness and effort.',
            },
            {
              step: 'Teacher Tip 3 · End-of-Term Keepsake',
              text: 'Pair Alphabet Master or English Superstar awards with a Name Tracing booklet for parents to take home.',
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

        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 font-heading">
              Explore More Free Teacher Tools
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Combine awards with custom name tracing, bingo boards, and smartboard games.
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline"
          >
            <span>All teacher tools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="max-w-3xl">
          <FAQAccordion items={certificateFaqs} title="Certificate Maker FAQ" />
        </div>

        <NewsletterBox source="tool-certificate-maker" />
      </div>
    </div>
  );
}
