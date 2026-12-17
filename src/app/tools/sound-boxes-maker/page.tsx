import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SoundBoxesGenerator } from '@/components/SoundBoxesGenerator';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { NewsletterBox } from '@/components/NewsletterBox';
import { AdUnit } from '@/components/AdUnit';
import { fetchWorksheetsBySubject } from '@/lib/worksheets-store';
import { buildToolMetadata, buildToolWebAppSchema } from '@/data/tools';
import { SOUND_BOX_PACK_PAGES } from '@/data/programmatic-tools';
import type { FAQItem } from '@/types/worksheet';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata = buildToolMetadata('sound-boxes-maker');

const soundBoxesFaqs: FAQItem[] = [
  {
    question: 'What are Elkonin Sound Boxes and how do they work?',
    answer:
      'Elkonin boxes (also called Say It, Tap It, Map It boxes) break spoken words into individual phonemes. Students say the picture name aloud, tap one circle per sound, and push a counter or write the matching grapheme in each connected box.',
  },
  {
    question: 'Why does "fish" or "duck" only have 3 boxes instead of 4?',
    answer:
      'In Science of Reading orthographic mapping, each box represents one spoken sound (phoneme), not one letter. Digraphs like sh, ch, th, ck, and vowel teams like oa or ee stay together in a single box.',
  },
  {
    question: 'What is the difference between Blank, 1st Sound, and Trace modes?',
    answer:
      'Blank boxes let students map every sound independently, 1st Sound gives beginners an anchor letter to build confidence, and Trace mode prints dashed letter strokes inside each box for guided phonics practice.',
  },
  {
    question: 'How should I use the 2×2 Center Mats layout?',
    answer:
      'Print the 2×2 Center Mats on cardstock and laminate them (or slide into dry-erase pockets). Students can map words with mini erasers, magnetic letters, bingo chips, or dry-erase markers all year long.',
  },
  {
    question: 'Are US Letter, A4, Full Color, and Ink-Saver B&W all supported?',
    answer:
      'Yes. Switch freely between Full Color and Ink-Saver Black & White illustrations and export in US Letter or A4—complete with a Teacher Answer Key showing every word segmented by sound.',
  },
];

export default async function SoundBoxesMakerToolPage() {
  const phonicsWorksheets = (await fetchWorksheetsBySubject('phonics')).slice(0, 4);
  const webAppSchema = buildToolWebAppSchema('sound-boxes-maker');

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
              { label: 'Elkonin Sound Boxes' },
            ]}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-14">
        <header className="flex flex-col items-start gap-6 xl:flex-row xl:items-center xl:justify-between xl:gap-10">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
              <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
              <span>Science of Reading · Say It, Tap It, Map It</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
              Free Elkonin Sound Boxes Generator
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Create printable Say It, Tap It, Map It phoneme mapping worksheets and 2×2 center mats for CVC words, digraphs (sh, ch, ck), 4-sound blends, and vowel teams—in Full Color or ink-saver B&amp;W (US Letter &amp; A4).
            </p>
          </div>
          <a
            href="https://edtechdir.com/awards/2026-12-17/kinderesl-sound-boxes-maker-51b56aeda1"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex max-w-full shrink-0 rounded-md transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E6B6B]"
          >
            {/* External award SVG. Plain img avoids a next/image remote domain change. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://edtechdir.com/awards/2026-12-17/kinderesl-sound-boxes-maker-51b56aeda1/badge.svg"
              width="278"
              height="76"
              alt="KinderESL Sound Boxes Maker · Product of the Day · EdTechDir · Dec 17, 2026"
              className="h-auto w-[278px] max-w-full"
            />
          </a>
        </header>

        <SoundBoxesGenerator />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: 'Routine 1 · Say, Tap & Map',
              text: 'Have learners name the picture, touch each tapping dot slowly from left to right, then push counters or write one sound in each box.',
            },
            {
              step: 'Routine 2 · One Sound Per Box',
              text: 'Teach young ESL readers early that two letters making one sound—like sh in fish or oa in boat—share a single sound box.',
            },
            {
              step: 'Routine 3 · Vowel Highlight Scaffold',
              text: 'Turn on Highlight Vowel Boxes to help kindergarteners spot the medial short vowel before reading matching decodable mini-books.',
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
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {tip.text}
              </p>
            </div>
          ))}
        </section>

        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-slate-800">
            <strong className="text-amber-950">Next Step in Your Phonics Lesson:</strong> Apply those mapped CVC words right away with our{' '}
            <Link
              href="/tools/mini-book-maker?theme=decodable-short-a"
              className="font-bold text-[#2E6B6B] underline"
            >
              6 Ready-Made CVC Decodable Mini-Books
            </Link>.
          </p>
          <Link
            href="/tools/mini-book-maker?theme=decodable-short-a"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#2E6B6B] hover:bg-[#225151] px-3.5 py-2 rounded-xl shrink-0 transition-colors"
          >
            <span>Open Decodable Books</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <AdUnit slotType="in-content" />

        <section className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
          <h2 className="text-base font-bold text-slate-900 font-heading">
            Phonics-Specific Elkonin Box Packs
          </h2>
          <p className="text-xs text-slate-600">
            Open a pre-loaded sound box worksheet set by vowel or phonics pattern:
          </p>
          <div className="flex flex-wrap gap-2">
            {SOUND_BOX_PACK_PAGES.map((item) => (
              <Link
                key={item.slug}
                href={`/tools/sound-boxes-maker/${item.slug}`}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:border-[#2E6B6B] hover:text-[#2E6B6B] transition-colors"
              >
                {item.title.replace(' Elkonin Sound Boxes', '').replace(' Sound Boxes', '')}
              </Link>
            ))}
          </div>
        </section>

        {phonicsWorksheets.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
                  Related Phonics &amp; CVC Printables
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Pair custom Elkonin boxes with ready-to-print phoneme and CVC sheets.
                </p>
              </div>
              <Link
                href="/worksheets/phonics"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline"
              >
                <span>All phonics PDFs</span>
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
          <FAQAccordion
            items={soundBoxesFaqs}
            title="Elkonin Sound Boxes FAQ"
          />
        </div>

        <NewsletterBox source="tool-sound-boxes-maker" />
      </div>
    </div>
  );
}
