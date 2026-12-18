import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { LessonPlansCatalogClient } from '@/components/LessonPlansCatalogClient';
import { FAQAccordion } from '@/components/FAQAccordion';
import { AdUnit } from '@/components/AdUnit';
import { NewsletterBox } from '@/components/NewsletterBox';
import { fetchPublishedLessonPlans } from '@/lib/lesson-plans-store';
import { getSiteUrl } from '@/config/site';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-meta';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Gamepad2,
  Music,
  Sparkles,
  Wrench,
} from 'lucide-react';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/lesson-plans`;
const seoTitle = 'Free Preschool ESL Lesson Plans | KinderESL';
const seoDescription =
  'Explore free preschool ESL lesson plans for ages 3–6. Find ready-to-use English lessons with printable worksheets, flashcards, phonics activities and classroom games. No registration required.';

export const metadata: Metadata = {
  title: {
    absolute: seoTitle,
  },
  description: seoDescription,
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: seoTitle,
    description: seoDescription,
    url: pageUrl,
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: seoTitle,
    description: seoDescription,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

const LESSON_PLAN_FAQS = [
  {
    question: 'Are these preschool ESL lesson plans really free to use and print?',
    answer:
      'Yes. All free preschool ESL lesson plans, printable worksheets, flashcards, mini books, and classroom games on KinderESL are 100% free for personal, homeschool, and school classroom use with no registration or paywall.',
  },
  {
    question: 'What ages and English levels are these lesson plans designed for?',
    answer:
      'Every lesson is written for preschool and kindergarten learners ages 3–6, with a focus on ESL/EFL beginners. Each plan includes simple differentiation tips for younger toddlers (ages 3–4) and older kindergarteners (ages 5–6).',
  },
  {
    question: 'How long is a typical KinderESL preschool English lesson?',
    answer:
      'Most ready-to-use preschool lesson plans are structured for a 20–30 minute block, divided into five short, high-engagement stages: Warm-Up, Vocabulary & Song, Printable Activity, Active Classroom Game, and Wrap-Up.',
  },
  {
    question: 'Do the lesson plans include matching printable worksheets and audio?',
    answer:
      'Yes. Each lesson plan links directly to matching printable worksheets (in both US Letter and A4), foldable mini books, circle-time songs, and custom teacher PDF makers so you have every classroom material in one place.',
  },
  {
    question: 'Can new ESL teachers or homeschool parents follow these plans with minimal prep?',
    answer:
      'Absolutely. Every plan lists exact prep time (usually 5 minutes), target vocabulary, simple sentence frames, and step-by-step teacher instructions written in plain, practical language.',
  },
];

const FIVE_STAGES = [
  {
    stage: '1. Warm-Up',
    duration: '5 min',
    desc: 'Circle-time greeting, weather/feeling check, and a familiar chant to lower anxiety and switch into English.',
  },
  {
    stage: '2. Vocabulary & Song',
    duration: '7 min',
    desc: 'Introduce 4–6 target words with picture flashcards, TPR hand motions, and a companion classroom song.',
  },
  {
    stage: '3. Guided Practice',
    duration: '8 min',
    desc: 'Hands-on tracing, matching, coloring, or foldable mini-book reading in US Letter & A4.',
  },
  {
    stage: '4. Active Classroom Game',
    duration: '7 min',
    desc: 'Total Physical Response (TPR), Smartboard games, or picture bingo to practice speaking aloud.',
  },
  {
    stage: '5. Wrap-Up',
    duration: '3 min',
    desc: 'Quick exit ticket, sticker/praise routine, and goodbye song to reinforce key sentence frames.',
  },
];

async function LessonPlansIndexContent() {
  const plans = await fetchPublishedLessonPlans();

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Free Preschool ESL Lesson Plans',
      description: seoDescription,
      url: pageUrl,
      isAccessibleForFree: true,
      author: {
        '@type': 'Organization',
        name: 'KinderESL Teaching Team',
        url: siteUrl,
      },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: plans.length,
        itemListElement: plans.map((plan, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${siteUrl}/lesson-plans/${plan.slug}`,
          name: plan.title,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: LESSON_PLAN_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Lesson Plans', item: pageUrl },
      ],
    },
  ];

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Lesson Plans' }]} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-12">
        {/* Hero */}
        <header className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
            <span>Ages 3–6 · 20–30 Min Ready-to-Use Format · No Registration Required</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            Free Preschool ESL Lesson Plans
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Explore <strong>free preschool ESL lesson plans</strong> built for ages 3–6, kindergarten classrooms, and beginner English learners. Each 20–30 minute ready-to-use lesson plan combines step-by-step teacher instructions with free printable worksheets, flashcards, phonics activities, and classroom games—100% free with no sign-up required.
          </p>
        </header>

        {/* Filterable Lesson Plan Grid */}
        <LessonPlansCatalogClient plans={plans} />

        <AdUnit slotType="in-content" />

        {/* 5-Stage Lesson Structure Overview (GEO + Educator Clarity) */}
        <section className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 space-y-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
              How Preschool ESL Lessons Are Structured (Ages 3–6)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Young English learners thrive on predictable transitions and short 5–8 minute bursts. Every KinderESL lesson plan for preschool teachers follows this proven 5-stage classroom flow:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {FIVE_STAGES.map((item) => (
              <div
                key={item.stage}
                className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#2E6B6B]">{item.stage}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                    <Clock className="w-2.5 h-2.5" />
                    {item.duration}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Connected Material Hubs */}
          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-bold text-slate-700 mr-1">
              Build your lesson kit:
            </span>
            <Link
              href="/worksheets"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#2E6B6B] text-xs font-bold text-slate-800 hover:text-[#2E6B6B] transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2E6B6B]" />
              <span>Printable Worksheets</span>
            </Link>
            <Link
              href="/songs"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#2E6B6B] text-xs font-bold text-slate-800 hover:text-[#2E6B6B] transition-colors"
            >
              <Music className="w-3.5 h-3.5 text-amber-600" />
              <span>Classroom Songs</span>
            </Link>
            <Link
              href="/mini-books"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#2E6B6B] text-xs font-bold text-slate-800 hover:text-[#2E6B6B] transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
              <span>Foldable Mini Books</span>
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#2E6B6B] text-xs font-bold text-slate-800 hover:text-[#2E6B6B] transition-colors"
            >
              <Wrench className="w-3.5 h-3.5 text-[#2E6B6B]" />
              <span>Teacher PDF Makers</span>
            </Link>
            <Link
              href="/games"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#2E6B6B] text-xs font-bold text-slate-800 hover:text-[#2E6B6B] transition-colors"
            >
              <Gamepad2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Smartboard Games</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </section>

        {/* Teacher FAQs */}
        <section className="max-w-4xl space-y-5">
          <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
            Preschool ESL Lesson Plan FAQs
          </h2>
          <FAQAccordion items={LESSON_PLAN_FAQS} />
        </section>

        <NewsletterBox source="lesson-plans-hub" />
      </div>
    </div>
  );
}

export default function LessonPlansPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Loading preschool ESL lesson plans...
        </div>
      }
    >
      <LessonPlansIndexContent />
    </Suspense>
  );
}
